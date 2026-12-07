package com.halesotech.NEWGEN.jobhub.config;

import com.halesotech.NEWGEN.jobhub.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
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
@EnableMethodSecurity // <--- ADD THIS
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final AuthenticationProvider authenticationProvider;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
//                .authorizeHttpRequests(auth -> auth
//                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
//                        .requestMatchers("/api/auth/**").permitAll()
//                        .requestMatchers(HttpMethod.GET, "/api/jobs", "/api/jobs/**").permitAll()
//
//                        .requestMatchers("/api/admin/**").hasAuthority("ADMIN")
//                        .requestMatchers("/api/student/**").hasAuthority("STUDENT")
//                        .requestMatchers("/api/employer/**").hasAuthority("HR")
//                        .requestMatchers("/api/jobs/**").hasAnyAuthority("HR", "ADMIN")
//                        .requestMatchers("/api/applications/**").hasAnyAuthority("STUDENT", "HR")
//                        .requestMatchers("/api/saved-jobs/**").hasAuthority("STUDENT")
//                        .requestMatchers("/api/files/**").authenticated()
//                        .requestMatchers("/api/learning/**").authenticated()
//                        .requestMatchers("/api/candidates/**").hasAuthority("HR")
//
//                        .anyRequest().authenticated()
//                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/jobs", "/api/jobs/**").permitAll()

                        // Admin
                        .requestMatchers("/api/admin/**").hasAuthority("ADMIN")

                        // Student
                        .requestMatchers("/api/student/**").hasAuthority("STUDENT")

                        // HR
                        .requestMatchers("/api/employer/**").hasAuthority("HR")

                        // Jobs (Create/Edit)
                        .requestMatchers("/api/jobs/**").hasAnyAuthority("HR", "ADMIN")

                        // Applications (CRITICAL FIX: Allow both GET and POST for Students/HR)
                        .requestMatchers("/api/applications/**").hasAnyAuthority("STUDENT", "HR")

                        // Saved Jobs
                        .requestMatchers("/api/saved-jobs/**").hasAuthority("STUDENT")

                        .requestMatchers("/api/files/**").authenticated()
                        .requestMatchers("/api/learning/**").authenticated()
                        .requestMatchers("/api/candidates/**").hasAuthority("HR")

                        .anyRequest().authenticated()
                )
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authenticationProvider(authenticationProvider)
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}