package com.shopease.demo.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.shopease.demo.filter.JwtAuthenticationFilter;
import com.shopease.demo.service.JwtService;

import jakarta.servlet.DispatcherType;

import org.springframework.security.web.csrf.CookieCsrfTokenRepository;

@Configuration
public class SecurityConfig {
	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public CookieCsrfTokenRepository csrfTokenRepository(
			@Value("${COOKIE_SECURE:false}") boolean cookieSecure) {

		CookieCsrfTokenRepository repository = CookieCsrfTokenRepository.withHttpOnlyFalse();

		repository.setCookieCustomizer(cookie -> {
			cookie.path("/");
			cookie.sameSite(cookieSecure ? "None" : "Lax");
			cookie.secure(cookieSecure);
		});

		return repository;
	}

	@Bean
	public CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration configuration = new CorsConfiguration();
		// Allow requests from React frontend
		configuration.setAllowedOrigins(List.of(
				"http://localhost:5173",
				"https://shopease-frontend-vs5k.onrender.com"));
		// Allow these HTTP methods
		configuration.setAllowedMethods(
				List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
		// Allow these request headers
		configuration.setAllowedHeaders(
				List.of("Content-Type", "X-XSRF-TOKEN"));
		configuration.setAllowCredentials(true);
		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/**", configuration);
		return source;

	}

	// Configure Spring Security
	@Bean
	public SecurityFilterChain securityFilterChain(
			HttpSecurity http,
			JwtService jwtService,
			CookieCsrfTokenRepository csrfTokenRepository) throws Exception {
		http

				.csrf(csrf -> csrf
						.spa()
						.csrfTokenRepository(csrfTokenRepository))
				.cors(cors -> cors.configurationSource(corsConfigurationSource()))

				// We don't want server-side login sessions
				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				// Disable Spring's default login mechanisms
				.formLogin(form -> form.disable())
				.httpBasic(basic -> basic.disable())
				.addFilterBefore(new JwtAuthenticationFilter(jwtService), UsernamePasswordAuthenticationFilter.class)

				// Temporarily allow all end points
				.authorizeHttpRequests(auth -> auth
						// Allow Spring Boot to display actual errors
						.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
						// Public APIs
						.requestMatchers(
								"/api/customers/signup",
								"/api/customers/login",
								"/api/customers/csrf")
						.permitAll()
						// Anyone can view products
						.requestMatchers(
								HttpMethod.GET, "/api/products/**")
						.permitAll()
						// Anyone can view uploaded profile images
						.requestMatchers(
								HttpMethod.GET, "/uploads/**")
						.permitAll()

						// Protected APIs
						.requestMatchers("/api/orders/**",
								"/api/cart",
								"/api/cart/**")
						.authenticated()
						.anyRequest().authenticated());
		return http.build();
	}

}
