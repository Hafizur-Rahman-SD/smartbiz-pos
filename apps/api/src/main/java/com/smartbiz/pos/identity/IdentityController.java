package com.smartbiz.pos.identity;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.smartbiz.pos.tenant.TenantAccess;
import com.smartbiz.pos.web.ApiProblem;

@RestController
@RequestMapping("/api/v1/auth")
@Profile("database")
class IdentityController {
    private final JdbcClient jdbc;
    private final PasswordEncoder passwords;
    private final CsrfTokenRepository csrfTokens;
    private final SessionStore sessions;
    private final TenantAccess tenants;
    private final String unknownAccountDigest;

    IdentityController(JdbcClient jdbc, PasswordEncoder passwords, CsrfTokenRepository csrfTokens,
                       SessionStore sessions, TenantAccess tenants) {
        this.jdbc = jdbc;
        this.passwords = passwords;
        this.csrfTokens = csrfTokens;
        this.sessions = sessions;
        this.tenants = tenants;
        unknownAccountDigest = passwords.encode(UUID.randomUUID().toString());
    }

    @GetMapping("/csrf")
    CsrfResponse csrf(CsrfToken csrf) {
        return new CsrfResponse(csrf.getHeaderName(), csrf.getToken());
    }

    @PostMapping("/login")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void login(@RequestBody Credentials input, HttpServletRequest request, HttpServletResponse response) {
        var email = input.email() == null ? "" : input.email().strip().toLowerCase(Locale.ROOT);
        var password = input.password();
        if (email.isEmpty() || email.length() > 254 || password == null || password.isEmpty()
                || password.length() > 72 || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ApiProblem(HttpStatus.UNPROCESSABLE_CONTENT, "invalid_login_input", "Enter a valid email and password.")
                .exception();
        }

        var account = jdbc.sql("""
            SELECT id, password_digest FROM smartbiz.users
            WHERE email = :email AND email_verified_at IS NOT NULL AND password_digest IS NOT NULL
            FOR SHARE
            """).param("email", email)
            .query((result, row) -> new PasswordAccount(result.getObject("id", UUID.class), result.getString("password_digest")))
            .optional();
        var digest = account.map(PasswordAccount::digest).orElse(unknownAccountDigest);
        if (!passwords.matches(password, digest) || account.isEmpty()) {
            throw new ApiProblem(HttpStatus.UNAUTHORIZED, "invalid_credentials", "Email or password is incorrect.").exception();
        }

        var session = request.getSession();
        sessions.revokeCookie(session.getId());
        sessions.open(account.orElseThrow().id(), request.changeSessionId());
        csrfTokens.saveToken(null, request, response);
    }

    @GetMapping("/me")
    CurrentUser me(@AuthenticationPrincipal SessionUser user) {
        return new CurrentUser(user.userId(), user.email(), tenants.memberships(user.userId()));
    }

    @GetMapping("/sessions")
    List<SessionStore.SessionSummary> sessions(@AuthenticationPrincipal SessionUser user) {
        return sessions.list(user);
    }

    @DeleteMapping("/sessions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void revoke(@AuthenticationPrincipal SessionUser user, @PathVariable UUID id, HttpServletRequest request) {
        if (!sessions.revoke(user.userId(), id)) {
            throw new ApiProblem(HttpStatus.NOT_FOUND, "session_not_found", "Session was not found.").exception();
        }
        if (user.sessionId().equals(id)) {
            request.getSession(false).invalidate();
        }
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@AuthenticationPrincipal SessionUser user, HttpServletRequest request) {
        sessions.revoke(user.userId(), user.sessionId());
        request.getSession(false).invalidate();
    }

    record Credentials(String email, String password) {
        @Override
        public String toString() {
            return "Credentials[redacted]";
        }
    }

    record CsrfResponse(String headerName, String token) {
        @Override
        public String toString() {
            return "CsrfResponse[headerName=" + headerName + "]";
        }
    }

    record CurrentUser(UUID userId, String email, List<TenantAccess.Membership> memberships) { }
    private record PasswordAccount(UUID id, String digest) { }
}
