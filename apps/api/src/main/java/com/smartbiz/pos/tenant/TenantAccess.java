package com.smartbiz.pos.tenant;

import java.util.List;
import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.smartbiz.pos.web.ApiProblem;

@Service
@Profile("database")
public class TenantAccess {
    private static final ApiProblem ORGANIZATION_NOT_FOUND =
        new ApiProblem(HttpStatus.NOT_FOUND, "organization_not_found", "Organization was not found.");

    private final JdbcClient jdbc;

    TenantAccess(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<Membership> memberships(UUID userId) {
        return jdbc.sql("""
            SELECT o.id, o.name, m.role
            FROM smartbiz.memberships m JOIN smartbiz.organizations o ON o.id = m.tenant_id
            WHERE m.user_id = :userId AND m.revoked_at IS NULL
            ORDER BY o.name, o.id
            """).param("userId", userId)
            .query((result, row) -> new Membership(result.getObject("id", UUID.class), result.getString("name"),
                result.getString("role")))
            .list();
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public UUID requireOwner(UUID userId, String selector) {
        UUID organizationId;
        try {
            organizationId = UUID.fromString(selector == null ? "" : selector);
        } catch (IllegalArgumentException e) {
            throw ORGANIZATION_NOT_FOUND.exception();
        }

        var role = jdbc.sql("""
            SELECT role FROM smartbiz.memberships WHERE user_id = :userId AND tenant_id = :organizationId
              AND revoked_at IS NULL
            """).param("userId", userId).param("organizationId", organizationId)
            .query(String.class).optional().orElseThrow(ORGANIZATION_NOT_FOUND::exception);
        if (!"OWNER".equals(role)) {
            throw new ApiProblem(HttpStatus.FORBIDDEN, "insufficient_permission", "Owner permission is required.").exception();
        }
        jdbc.sql("SELECT set_config('smartbiz.tenant_id', :tenant, true)")
            .param("tenant", organizationId.toString()).query(String.class).single();
        return organizationId;
    }

    public record Membership(UUID organizationId, String name, String role) { }
}
