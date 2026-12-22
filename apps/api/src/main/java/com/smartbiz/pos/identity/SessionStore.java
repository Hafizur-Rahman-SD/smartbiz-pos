package com.smartbiz.pos.identity;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
@Profile("database")
class SessionStore {
    private final JdbcClient jdbc;

    SessionStore(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    Optional<SessionUser> findActive(String servletSessionId) {
        return jdbc.sql("""
            SELECT s.id, s.user_id, u.email
            FROM smartbiz.user_sessions s JOIN smartbiz.users u ON u.id = s.user_id
            WHERE s.session_digest = :digest AND s.revoked_at IS NULL
              AND s.expires_at > now() AND u.email_verified_at IS NOT NULL
            """)
            .param("digest", digest(servletSessionId))
            .query((result, row) -> new SessionUser(result.getObject("id", UUID.class),
                result.getObject("user_id", UUID.class), result.getString("email")))
            .optional();
    }

    void open(UUID userId, String servletSessionId) {
        jdbc.sql("""
            INSERT INTO smartbiz.user_sessions (user_id, session_digest, expires_at)
            VALUES (:userId, :digest, now() + interval '30 minutes')
            """)
            .param("userId", userId)
            .param("digest", digest(servletSessionId))
            .update();
    }

    void revokeCookie(String servletSessionId) {
        jdbc.sql("""
            UPDATE smartbiz.user_sessions SET revoked_at = now()
            WHERE session_digest = :digest AND revoked_at IS NULL
            """).param("digest", digest(servletSessionId)).update();
    }

    boolean revoke(UUID userId, UUID sessionId) {
        return jdbc.sql("""
            UPDATE smartbiz.user_sessions SET revoked_at = now()
            WHERE user_id = :userId AND id = :sessionId AND revoked_at IS NULL AND expires_at > now()
            """).param("userId", userId).param("sessionId", sessionId).update() == 1;
    }

    List<SessionSummary> list(SessionUser user) {
        return jdbc.sql("""
            SELECT id, created_at, expires_at FROM smartbiz.user_sessions
            WHERE user_id = :userId AND revoked_at IS NULL AND expires_at > now()
            ORDER BY created_at DESC, id LIMIT 100
            """).param("userId", user.userId())
            .query((result, row) -> new SessionSummary(result.getObject("id", UUID.class),
                result.getObject("created_at", OffsetDateTime.class), result.getObject("expires_at", OffsetDateTime.class),
                user.sessionId().equals(result.getObject("id", UUID.class))))
            .list();
    }

    private static byte[] digest(String sessionId) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(sessionId.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("The required digest provider is unavailable", exception);
        }
    }

    record SessionSummary(UUID id, OffsetDateTime createdAt, OffsetDateTime expiresAt, boolean current) { }
}
