package com.smartbiz.pos;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.security.crypto.password.PasswordEncoder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import static org.assertj.core.api.Assertions.assertThat;

@EnabledIfEnvironmentVariable(named = "SMARTBIZ_P07_TEST_JDBC_URL",
    matches = "jdbc:postgresql://127\\.0\\.0\\.1:[0-9]+/smartbiz_p07_test")
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "spring.profiles.active=database",
    "debug=false",
    "spring.datasource.url=${SMARTBIZ_P07_TEST_JDBC_URL}",
    "spring.datasource.username=p07_runtime",
    "spring.datasource.password=",
    "spring.flyway.url=${SMARTBIZ_P07_TEST_JDBC_URL}",
    "spring.flyway.user=p07_owner",
    "spring.flyway.password=",
    "spring.flyway.enabled=true"
})
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class IdentityAccessTest {
    private static final String AUTH = "/api/v1/auth";
    private static final String OWNER_EMAIL = "owner-a@example.test";
    private static final String OTHER_OWNER_EMAIL = "owner-b@example.test";
    private static final String CASHIER_EMAIL = "cashier@example.test";
    private static final String PENDING_EMAIL = "pending@example.test";

    @LocalServerPort
    private int port;

    @Autowired
    private JsonMapper json;

    @Autowired
    private PasswordEncoder passwords;

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private final String password = UUID.randomUUID().toString();
    private final UUID organization = UUID.randomUUID();
    private final UUID branch = UUID.randomUUID();
    private final UUID otherOrganization = UUID.randomUUID();
    private final UUID otherBranch = UUID.randomUUID();
    private JdbcClient database;
    private UUID cashierId;

    @BeforeAll
    void prepareDatabase() {
        var ownerDataSource = new DriverManagerDataSource(System.getenv("SMARTBIZ_P07_TEST_JDBC_URL"), "p07_owner", "");
        database = JdbcClient.create(ownerDataSource);
        database.sql("GRANT USAGE ON SCHEMA smartbiz TO p07_runtime").update();
        database.sql("""
            GRANT SELECT ON smartbiz.users, smartbiz.organizations, smartbiz.memberships,
                smartbiz.branches, smartbiz.branch_vat_settings, smartbiz.user_sessions TO p07_runtime
            """).update();
        database.sql("GRANT UPDATE (email_verified_at) ON smartbiz.users TO p07_runtime").update();
        database.sql("GRANT INSERT, UPDATE (revoked_at) ON smartbiz.user_sessions TO p07_runtime").update();

        var digest = passwords.encode(password);
        var owner = addUser(OWNER_EMAIL, digest, true);
        var otherOwner = addUser(OTHER_OWNER_EMAIL, digest, true);
        cashierId = addUser(CASHIER_EMAIL, digest, true);
        addUser(PENDING_EMAIL, digest, false);
        addOrganization(organization, branch, "Shop A", owner);
        addOrganization(otherOrganization, otherBranch, "Shop B", otherOwner);
        database.sql("INSERT INTO smartbiz.memberships (tenant_id, user_id, role) VALUES (?, ?, 'CASHIER')")
            .params(organization, cashierId).update();
        database.sql("""
            INSERT INTO smartbiz.branch_vat_settings (tenant_id, branch_id, enabled, rate_percent, updated_by)
            VALUES (?, ?, true, 5.2500, ?)
            """).params(organization, branch, owner).update();
    }

    @Test
    void requiresCsrfAndRotatesTheSessionAndTokenOnLogin() throws Exception {
        var browser = new Browser();
        assertProblem(browser.send("GET", AUTH + "/me", null), 401, "sign_in_required");
        assertProblem(browser.send("POST", AUTH + "/login", credentials(OWNER_EMAIL, password)), 403, "csrf_denied");

        var anonymousCsrf = browser.refreshCsrf();
        var anonymousCookie = browser.cookie;
        assertProblem(browser.send("POST", AUTH + "/login", credentials(PENDING_EMAIL, password)), 401, "invalid_credentials");
        assertProblem(browser.send("POST", AUTH + "/login", credentials("missing@example.test", password)), 401, "invalid_credentials");
        assertProblem(browser.send("POST", AUTH + "/login", credentials(OWNER_EMAIL, "wrong")), 401, "invalid_credentials");

        assertThat(browser.send("POST", AUTH + "/login", credentials(OWNER_EMAIL.toUpperCase(Locale.ROOT), password))
            .statusCode()).isEqualTo(204);
        assertThat(browser.cookie != null && !anonymousCookie.equals(browser.cookie)).isTrue();

        var oldBrowser = new Browser();
        oldBrowser.cookie = anonymousCookie;
        assertProblem(oldBrowser.send("GET", AUTH + "/me", null), 401, "sign_in_required");
        var me = browser.send("GET", AUTH + "/me", null);
        assertThat(me.statusCode()).isEqualTo(200);
        assertThat(me.headers().firstValue("Cache-Control").orElse("")).contains("no-store");
        var identity = json.readTree(me.body());
        assertThat(identity.path("memberships").size()).isOne();
        assertThat(identity.path("memberships").get(0).path("role").asString()).isEqualTo("OWNER");

        browser.csrf = anonymousCsrf;
        assertProblem(browser.send("POST", AUTH + "/logout", null), 403, "csrf_denied");
        browser.refreshCsrf();
        assertThat(browser.send("POST", AUTH + "/logout", null).statusCode()).isEqualTo(204);
        assertProblem(browser.send("GET", AUTH + "/me", null), 401, "sign_in_required");
    }

    @Test
    void expiresSessionsAndAllowsRevocationOnlyByTheAccountOwner() throws Exception {
        var first = new Browser();
        var second = new Browser();
        var other = new Browser();
        first.login(OWNER_EMAIL);
        second.login(OWNER_EMAIL);
        other.login(OTHER_OWNER_EMAIL);
        var secondId = currentSessionId(second);
        var firstId = currentSessionId(first);

        assertProblem(other.send("DELETE", AUTH + "/sessions/" + secondId, null), 404, "session_not_found");
        assertThat(second.send("GET", AUTH + "/me", null).statusCode()).isEqualTo(200);
        assertThat(first.send("DELETE", AUTH + "/sessions/" + secondId, null).statusCode()).isEqualTo(204);
        assertProblem(second.send("GET", AUTH + "/me", null), 401, "sign_in_required");

        database.sql("""
            UPDATE smartbiz.user_sessions SET created_at = now() - interval '2 hours', expires_at = now() - interval '1 hour'
            WHERE id = ?
            """).param(firstId).update();
        assertProblem(first.send("GET", AUTH + "/me", null), 401, "sign_in_required");
    }

    @Test
    void enforcesTheCurrentTenantAndRoleUnderAPostgresRuntimeRole() throws Exception {
        var owner = new Browser();
        var cashier = new Browser();
        var other = new Browser();
        owner.login(OWNER_EMAIL);
        cashier.login(CASHIER_EMAIL);
        other.login(OTHER_OWNER_EMAIL);
        var ownerVat = vat(owner, organization, branch);
        assertThat(ownerVat.statusCode()).isEqualTo(200);
        assertThat(json.readTree(ownerVat.body()).path("ratePercent").asString()).isEqualTo("5.2500");
        assertProblem(vat(owner, otherOrganization, otherBranch), 404, "organization_not_found");
        assertProblem(vat(owner, organization, otherBranch), 404, "branch_not_found");
        assertProblem(owner.send("GET", branchPath(branch), null), 404, "organization_not_found");
        assertProblem(vat(cashier, organization, branch), 403, "insufficient_permission");

        var otherVat = vat(other, otherOrganization, otherBranch);
        assertThat(otherVat.statusCode()).isEqualTo(200);
        assertThat(json.readTree(otherVat.body()).path("enabled").isNull()).isTrue();
        database.sql("UPDATE smartbiz.memberships SET revoked_at = now() WHERE tenant_id = ? AND user_id = ?")
            .params(organization, cashierId).update();
        assertProblem(vat(cashier, organization, branch), 404, "organization_not_found");
        var me = cashier.send("GET", AUTH + "/me", null);
        assertThat(json.readTree(me.body()).path("memberships").size()).isZero();
    }

    private UUID addUser(String email, String digest, boolean verified) {
        return database.sql("""
            INSERT INTO smartbiz.users (email, password_digest, email_verified_at)
            VALUES (?, ?, CASE WHEN ? THEN now() END) RETURNING id
            """).params(email, digest, verified).query(UUID.class).single();
    }

    private void addOrganization(UUID tenantId, UUID branchId, String name, UUID ownerId) {
        database.sql("INSERT INTO smartbiz.organizations (id, name) VALUES (?, ?)")
            .params(tenantId, name).update();
        database.sql("INSERT INTO smartbiz.branches (tenant_id, id, name) VALUES (?, ?, ?)")
            .params(tenantId, branchId, name).update();
        database.sql("INSERT INTO smartbiz.memberships (tenant_id, user_id, role) VALUES (?, ?, 'OWNER')")
            .params(tenantId, ownerId).update();
    }

    private UUID currentSessionId(Browser browser) throws Exception {
        var result = browser.send("GET", AUTH + "/sessions", null);
        assertThat(result.statusCode()).isEqualTo(200);
        for (JsonNode session : json.readTree(result.body())) {
            if (session.path("current").asBoolean()) {
                return UUID.fromString(session.path("id").asString());
            }
        }
        throw new AssertionError("Current session was missing from the session list");
    }

    private HttpResponse<String> vat(Browser browser, UUID tenant, UUID location) throws Exception {
        return browser.send("GET", branchPath(location), null, Map.of("X-Organization-Id", tenant.toString()));
    }

    private String branchPath(UUID location) {
        return "/api/v1/branches/" + location + "/vat-settings";
    }

    private String credentials(String email, String value) {
        return json.writeValueAsString(Map.of("email", email, "password", value));
    }

    private void assertProblem(HttpResponse<String> response, int status, String code) {
        assertThat(response.statusCode()).isEqualTo(status);
        assertThat(response.headers().firstValue("Content-Type").orElse("")).startsWith("application/problem+json");
        var problem = json.readTree(response.body());
        assertThat(problem.path("code").asString()).isEqualTo(code);
        assertThat(problem.path("correlationId").asString()).isNotBlank();
    }

    private final class Browser {
        private String cookie;
        private String csrfHeader;
        private String csrf;

        void login(String email) throws Exception {
            refreshCsrf();
            assertThat(send("POST", AUTH + "/login", credentials(email, password)).statusCode()).isEqualTo(204);
            refreshCsrf();
        }

        String refreshCsrf() throws Exception {
            var response = send("GET", AUTH + "/csrf", null);
            assertThat(response.statusCode()).isEqualTo(200);
            var data = json.readTree(response.body());
            csrfHeader = data.path("headerName").asString();
            csrf = data.path("token").asString();
            assertThat(csrf != null && !csrf.isBlank()).isTrue();
            return csrf;
        }

        HttpResponse<String> send(String method, String path, String body) throws Exception {
            return send(method, path, body, Map.of());
        }

        HttpResponse<String> send(String method, String path, String body, Map<String, String> headers) throws Exception {
            var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).timeout(Duration.ofSeconds(15));
            if (cookie != null) {
                // This isolated HTTP test forwards the Secure cookie explicitly.
                request.header("Cookie", cookie);
            }
            if (csrf != null && !"GET".equals(method)) {
                request.header(csrfHeader, csrf);
            }
            if (body != null) {
                request.header("Content-Type", "application/json");
            }
            headers.forEach(request::header);
            var response = http.send(request.method(method,
                body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body)).build(),
                HttpResponse.BodyHandlers.ofString());
            response.headers().firstValue("Set-Cookie").ifPresent(value -> {
                var attributes = value.substring(value.indexOf(';')).toLowerCase(Locale.ROOT);
                assertThat(attributes).contains("; secure", "; httponly", "; samesite=lax").doesNotContain("domain=");
                cookie = value.substring(0, value.indexOf(';'));
            });
            return response;
        }
    }
}
