package com.shopease.demo.controller;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.shopease.demo.dto.CustomerProfileDTO;
import com.shopease.demo.dto.LoginRequestDTO;
import com.shopease.demo.dto.LoginResponseDTO;
import com.shopease.demo.dto.SignupRequestDTO;
import com.shopease.demo.entity.Customer;
import com.shopease.demo.service.CustomerService;
import com.shopease.demo.service.JwtService;
import org.springframework.security.web.csrf.CsrfToken;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {
	private final CustomerService customerService;
	private final JwtService jwtService;
	private final boolean cookieSecure;
	private final long jwtExpiration;

	public CustomerController(CustomerService customerService, JwtService jwtService,
			@Value("${jwt.expiration}") long jwtExpiration, @Value("${app.cookie-secure:false}") boolean cookieSecure) {
		this.customerService = customerService;
		this.jwtService = jwtService;
		this.jwtExpiration = jwtExpiration;
		this.cookieSecure = cookieSecure;
	}

	@PostMapping("/signup")
	public String signup(@RequestBody SignupRequestDTO request) {
		customerService.signup(request);
		return "Customer registered successfully!";
	}

	@PostMapping("/login")
	public ResponseEntity<LoginResponseDTO> login(@RequestBody LoginRequestDTO request) {
		Customer customer = customerService.login(request);
		String token = jwtService.generateToken(customer);
		ResponseCookie cookie = ResponseCookie.from("access_token", token)
				.httpOnly(true)
				.secure(cookieSecure)
				.sameSite(cookieSecure ? "None" : "Lax")
				.path("/")
				.maxAge(Duration.ofMillis(jwtExpiration))
				.build();
		// 4. Create response containing safe customer details
		LoginResponseDTO response = new LoginResponseDTO();

		response.setId(customer.getId());
		response.setFullName(customer.getFullName());
		response.setEmail(customer.getEmail());
		response.setMobile(customer.getMobile());
		return ResponseEntity.ok()
				.header(HttpHeaders.SET_COOKIE, cookie.toString())
				.body(response);
	}

	@GetMapping("/csrf")
	public ResponseEntity<String> getCsrfToken(
			@CookieValue(name = "XSRF-TOKEN", required = false) String token,
			CsrfToken csrfToken) {

		// Force Spring Security to generate the token if it doesn't exist
		csrfToken.getToken();

		// First request: cookie is being generated
		if (token == null) {
			return ResponseEntity.noContent().build();
		}

		// Return the raw token from the cookie
		return ResponseEntity.ok(token);
	}

	@GetMapping("/profile")
	public CustomerProfileDTO getProfile() {
		return customerService.getProfile();
	}

	@PostMapping("/logout")
	public ResponseEntity<Void> logout() {
		ResponseCookie cookie = ResponseCookie.from("access_token", "")
				.httpOnly(true)
				.secure(cookieSecure)
				.sameSite(cookieSecure ? "None" : "Lax")
				.path("/")
				.maxAge(Duration.ZERO)
				.build();
		return ResponseEntity.noContent()
				.header(HttpHeaders.SET_COOKIE, cookie.toString()).build();
	}

	@PostMapping("/profile/image")
	public String uploadProfileImage(@RequestParam("file") MultipartFile file) {
		return customerService.uploadProfileImage(file);

	}
}
