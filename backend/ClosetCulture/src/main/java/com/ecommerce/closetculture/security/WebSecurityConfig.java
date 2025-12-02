package com.ecommerce.closetculture.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.ecommerce.closetculture.config.keygenerator.GenerateKeys;
import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jose.jwk.JWKSet;

@Configuration
@EnableWebSecurity
public class WebSecurityConfig {

    // ---------encoder & decoder-------------------------------------------------
    @Autowired
    GenerateKeys generatedkeys;

    public JWKSource<SecurityContext> jwkSet() {
        return new ImmutableJWKSet<SecurityContext>(new JWKSet(generatedkeys.rsaKey));
    }

    @Bean
    public JwtEncoder jwtEncoder() {
        return new NimbusJwtEncoder(jwkSet());
    }

    @Bean
    public JwtDecoder jwtDecoder() {
        return NimbusJwtDecoder.withPublicKey(generatedkeys.rsaPublicKey).build();
    }

    // ---------authenticator-------------------------------------------------
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authManager(UserDetailsService userDetails) {
        DaoAuthenticationProvider authenticator = new DaoAuthenticationProvider(userDetails);
        authenticator.setPasswordEncoder(passwordEncoder());
        return new ProviderManager(authenticator);
    }

    // ---------security config-------------------------------------------------
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http.csrf(csrf -> csrf.disable()); // Disable CSRF for APIs

        // 🔑 Important for JWT
        http.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        http.authorizeHttpRequests(auth -> auth.requestMatchers(
                "/",
                "/swagger-ui/**",
                "/v3/api-docs/**",
                "/account/register",
                "/auth/token",
                "/account/forget-password",
                "/collection/view-all",
                "/product/view-all",
                "/collection/download/**",
                "/collection/pagination",
                "/collection/filter",
                "/stock/view-all").permitAll()

                .requestMatchers("/collection/view-by-prodid/**", "/stock/view-by/**", "/account/view-by-id/**", "/stock/download-img/**","/collection/filter-pagination/**")
                .hasAnyAuthority("SCOPE_USER", "SCOPE_ADMIN")

                .requestMatchers(
                        "/account/view-all",
                        "/account/view-by-id/*",
                        "/account/delete-by-id/*",
                        "/product/**",
                        "/collection/**",
                        "/stock/**")
                .hasAuthority("SCOPE_ADMIN")
                .anyRequest().authenticated());

        http.oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()));

        http.cors(Customizer.withDefaults()); //Enable CORS

        return http.build();
    }

    // ---------WebMvc config-------------------------------------------------
    @Bean
    public WebMvcConfigurer corsConfig() {

        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins("http://localhost:3000")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .maxAge(3600); // for preflight
            }
        };
    }

}
