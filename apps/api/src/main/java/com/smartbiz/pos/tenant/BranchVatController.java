package com.smartbiz.pos.tenant;

import java.util.UUID;

import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import com.smartbiz.pos.identity.SessionUser;
import com.smartbiz.pos.web.ApiProblem;

@RestController
@Profile("database")
class BranchVatController {
    private final JdbcClient jdbc;
    private final TenantAccess tenants;

    BranchVatController(JdbcClient jdbc, TenantAccess tenants) {
        this.jdbc = jdbc;
        this.tenants = tenants;
    }

    @GetMapping("/api/v1/branches/{id}/vat-settings")
    @Transactional(readOnly = true)
    VatSettings settings(@AuthenticationPrincipal SessionUser user, @PathVariable UUID id,
                         @RequestHeader(value = "X-Organization-Id", required = false) String selector) {
        var organizationId = tenants.requireOwner(user.userId(), selector);
        return jdbc.sql("""
            SELECT v.enabled, v.rate_percent
            FROM smartbiz.branches b LEFT JOIN smartbiz.branch_vat_settings v
              ON v.tenant_id = b.tenant_id AND v.branch_id = b.id
            WHERE b.tenant_id = :tenant AND b.id = :branch
            """).param("tenant", organizationId).param("branch", id)
            .query((result, row) -> new VatSettings(result.getObject("enabled", Boolean.class), result.getString("rate_percent")))
            .optional().orElseThrow(() -> new ApiProblem(HttpStatus.NOT_FOUND, "branch_not_found", "Branch was not found.")
                .exception());
    }

    record VatSettings(Boolean enabled, String ratePercent) { }
}
