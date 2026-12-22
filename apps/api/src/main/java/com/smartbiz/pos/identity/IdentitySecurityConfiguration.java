package com.smartbiz.pos.identity;

import java.io.IOException;
import java.util.List;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.web.authentication.preauth.PreAuthenticatedAuthenticationToken;
import org.springframework.security.web.context.NullSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.json.JsonMapper;

import com.smartbiz.pos.web.ApiProblem;

@Configuration(proxyBeanMethods = false)
@Profile("database")
class IdentitySecurityConfiguration {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    CsrfTokenRepository csrfTokenRepository() {
        return new HttpSessionCsrfTokenRepository();
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, SessionStore sessions,
                                             CsrfTokenRepository csrfTokens, JsonMapper json) throws Exception {
        var csrfDenied = new ApiProblem(HttpStatus.FORBIDDEN, "csrf_denied", "A valid CSRF token is required.");
        var signInRequired = new ApiProblem(HttpStatus.UNAUTHORIZED, "sign_in_required", "Sign in to continue.");
        var accessDenied = new ApiProblem(HttpStatus.FORBIDDEN, "access_denied", "Access is denied.");

        return http
            .securityContext(context -> context.securityContextRepository(new NullSecurityContextRepository()))
            .requestCache(cache -> cache.disable())
            .logout(logout -> logout.disable())
            .csrf(csrf -> csrf.csrfTokenRepository(csrfTokens))
            .exceptionHandling(errors -> errors
                .authenticationEntryPoint((request, response, error) -> signInRequired.write(json, response))
                .accessDeniedHandler((request, response, error) -> {
                    var problem = error instanceof CsrfException ? csrfDenied : accessDenied;
                    problem.write(json, response);
                }))
            .addFilterBefore(new SessionAuthenticationFilter(sessions), AnonymousAuthenticationFilter.class)
            .authorizeHttpRequests(routes -> routes
                .requestMatchers(HttpMethod.GET, "/actuator/health", "/actuator/health/**", "/api/v1/auth/csrf").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/auth/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/auth/logout").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/v1/auth/me", "/api/v1/auth/sessions", "/api/v1/branches/*/vat-settings").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/v1/auth/sessions/*").authenticated()
                .anyRequest().denyAll())
            .build();
    }

    private static final class SessionAuthenticationFilter extends OncePerRequestFilter {
        private final SessionStore sessions;

        private SessionAuthenticationFilter(SessionStore sessions) {
            this.sessions = sessions;
        }

        @Override
        protected boolean shouldNotFilter(HttpServletRequest request) {
            return !request.getServletPath().startsWith("/api/v1/");
        }

        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                throws IOException, ServletException {
            var session = request.getSession(false);
            if (session != null) {
                sessions.findActive(session.getId()).ifPresent(user -> {
                    var authentication = new PreAuthenticatedAuthenticationToken(user, null, List.of());
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                });
            }
            chain.doFilter(request, response);
        }
    }
}
