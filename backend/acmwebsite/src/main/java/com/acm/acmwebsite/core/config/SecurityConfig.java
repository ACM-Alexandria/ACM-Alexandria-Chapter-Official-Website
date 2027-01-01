package com.acm.acmwebsite.core.config;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig { // Renamed from CorsConfig as recommended

    // 1. Keep the robust property injection from HEAD
    @Value("${app.frontend.urls:#{null}}")
    private String frontendUrlsRaw;

    // We inject the JwtFilter here via constructor (@RequiredArgsConstructor)
    private final JwtFilter jwtFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                // 1. CORS: Use the configuration source defined below
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                // 2. CSRF: Disable it because we use JWTs (Stateless)
                .csrf(AbstractHttpConfigurer::disable)

                // 3. Authorization Rules
                .authorizeHttpRequests(auth -> auth
                        // Allow CORS preflight requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        // Email-lock status is readable by HR Committee members too; the role check
                        // for it lives in SystemSettingsController (must come before /api/admin/**)
                        .requestMatchers(HttpMethod.GET, "/api/admin/settings/email-lock").authenticated()
                        // Archiving the current season is super-admin only; the other past-board
                        // management endpoints fall through to the broader admin matcher below.
                        .requestMatchers(HttpMethod.POST, "/api/admin/boards/archive").hasRole("SUPER_ADMIN")
                        // Secure admin endpoints
                        .requestMatchers("/api/admin/**")
                        .hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD")
                        // Exclusive forms are internal (ACM members and the boards only) or external (also visitors who
                        // are not signed in and the plain USER role). Active forms, a form's details and its questions
                        // are open here; ExclusiveFormController hides internal forms from everyone else.
                        .requestMatchers(HttpMethod.GET, "/api/exclusive-forms/active", "/api/exclusive-forms/*",
                                "/api/exclusive-forms/*/questions").permitAll()
                        // Applying needs a sign-in; the controller checks the form is visible to that account.
                        .requestMatchers(HttpMethod.POST, "/api/exclusive-forms/*/register").authenticated()
                        .requestMatchers(HttpMethod.DELETE, "/api/exclusive-forms/*/register/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/exclusive-forms/*/is-registered/*").authenticated()
                        // The full list (inactive forms too) and everything else stays with members and the boards.
                        .requestMatchers("/api/exclusive-forms/**")
                        .hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD", "ACM_MEMBER")
                        // Explicitly secure registration endpoints
                        .requestMatchers(HttpMethod.POST, "/api/events/*/register").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/clubs/*/register").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/committee/*/register").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/program/*/register").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/events/*/is-registered/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/clubs/*/is-registered/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/committee/*/is-registered/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/program/*/is-registered/*").authenticated()
                        // Secure feedback submission and screenshot uploads for authenticated users
                        // only
                        .requestMatchers(HttpMethod.POST, "/api/feedback/**").authenticated()
                        // Event reviews: public summary + public comments; rest requires auth / admin
                        .requestMatchers(HttpMethod.POST, "/api/event-reviews/summary").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/event-reviews/comments/public").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/event-reviews/add").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/event-reviews/mine").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/event-reviews/admin").hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD")
                        .requestMatchers(HttpMethod.POST, "/api/event-reviews/comments").hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD")
                        .requestMatchers(HttpMethod.PATCH, "/api/event-reviews/visibility").hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD")
                        // Allow only GET requests to social links for unauthenticated users
                        .requestMatchers(HttpMethod.GET, "/api/socialLinks/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/faq/**").permitAll()
                        // Restrict write operations on social links to SUPER_ADMIN
                        .requestMatchers(HttpMethod.POST, "/api/socialLinks/**")
                        .hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD")
                        .requestMatchers(HttpMethod.PUT, "/api/socialLinks/**")
                        .hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD")
                        .requestMatchers(HttpMethod.DELETE, "/api/socialLinks/**")
                        .hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD")
                        // Public board browsing; writes retain their existing authorization.
                        .requestMatchers(HttpMethod.GET, "/api/boards/seasons", "/api/boards/past/*").permitAll()
                        // Chapter projects: published ones are public, the list with drafts and all writes are not.
                        .requestMatchers(HttpMethod.GET, "/api/projects/manage")
                        .hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD")
                        .requestMatchers(HttpMethod.GET, "/api/projects", "/api/projects/*").permitAll()
                        .requestMatchers("/api/projects/**")
                        .hasAnyRole("SUPER_ADMIN", "ACM_HIGH_BOARD", "ACM_COMMITTEE_BOARD", "ACM_CLUB_BOARD")
                        // Public chapter totals shown on the home page.
                        .requestMatchers(HttpMethod.GET, "/api/stats").permitAll()
                        // Public badge pages (shared on LinkedIn).
                        .requestMatchers(HttpMethod.GET, "/api/public/**").permitAll()
                        // Shared badge links: the link-preview page and its image (BadgeShareController).
                        .requestMatchers(HttpMethod.GET, "/share/**").permitAll()
                        // Allow these specific endpoints without login
                        .requestMatchers(
                                "/error",
                                "/api/v1/auth/login",
                                "/api/v1/auth/register",
                                "/api/v1/auth/google",
                                "/api/v1/auth/forgot-password",
                                "/api/v1/auth/reset-password",
                                "/api/v1/auth/refresh",
                                "/api/v1/auth/confirm-email",
                                "/api/v1/auth/resend-confirmation-email",
                                "/api/v1/user/logout",
                                "/api/clubs/**",
                                "/api/events/**",
                                "/api/highboard/**",
                                "/api/committee/**",
                                "/api/program/**",
                                "/api/socialLinks",
                                "/api/socialLinks/**",
                                "/api/gallery",
                                "/api/gallery/**",
                                "/api/radio/**",
                                "/api/partners/**")
                        .permitAll()
                        // All other requests require a valid JWT
                        .anyRequest().authenticated())

                // 4. Session: Stateless (No JSESSIONID cookies)
                .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                // 5. Filter: Add JWT Filter before the standard username/password check
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * Replaces 'WebMvcConfigurer'. Safer because Spring Security applies this
     * BEFORE the request reaches the controllers.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        // 2. Merge HEAD's dynamic URL logic into the Sprint branch's
        // CorsConfigurationSource
        if (!StringUtils.hasText(frontendUrlsRaw)) {
            // dev-friendly fallback — allow localhost ports
            configuration.setAllowedOriginPatterns(List.of("http://localhost:*"));
        } else {
            String normalized = frontendUrlsRaw.trim();
            String[] origins = StringUtils.commaDelimitedListToStringArray(normalized);
            configuration.setAllowedOrigins(List.of(origins));
        }

        // Allowed HTTP Methods
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));

        // Allowed Headers
        configuration.setAllowedHeaders(List.of("*"));

        // Allow Cookies/Credentials
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    // Note: If you need the PasswordEncoder here, uncomment it. Otherwise, ensure
    // it's defined in another @Configuration class so UserServiceImpl doesn't
    // crash.
    /*
     * @Bean
     * public PasswordEncoder passwordEncoder() {
     * return new BCryptPasswordEncoder();
     * }
     */
}