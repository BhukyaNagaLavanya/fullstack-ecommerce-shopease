package com.shopease.demo.filter;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.web.filter.OncePerRequestFilter;

import com.shopease.demo.service.JwtService;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;


public class JwtAuthenticationFilter extends OncePerRequestFilter{
	private final JwtService jwtService;
	public JwtAuthenticationFilter(JwtService jwtService) {
		this.jwtService=jwtService;
	}
	@Override
	protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain filterChain) throws ServletException,IOException{
		 /** 1. Read Authorization header
		String authHeader=request.getHeader("Authorization");
		 // 2. Check whether Bearer token exists
		if(authHeader==null||!authHeader.startsWith("Bearer ")) {
			filterChain.doFilter(request, response);
			return;
		}
		 // 3. Extract actual JWT
		String token=authHeader.substring(7);**/
		
		
		// 1. Get cookies from the incoming request
        Cookie[] cookies = request.getCookies();

        String token = null;
        // 2. Find the cookie named access_token
        if (cookies != null) {

            for (Cookie cookie : cookies) {

                if ("access_token".equals(cookie.getName())) {
                    token = cookie.getValue();
                    break;
                }
            }
        }
        // 3. If cookie or token is missing, continue without authentication
        if (token == null || token.isBlank()) {
            filterChain.doFilter(request, response);
            return;
        }
        
		try {
		
		// 4. Validate JWT
		if(jwtService.validateToken(token)) {
            // 5. Extract customer ID
			String customerId=jwtService.extractCustomerId(token);
			 // 6. Create Authentication object
			UsernamePasswordAuthenticationToken authentication=new UsernamePasswordAuthenticationToken(
					customerId,
					null,
					List.of(new SimpleGrantedAuthority("ROLE_CUSTOMER"))
					);
            // 7. Store authentication in Spring Security
			SecurityContextHolder.getContext().setAuthentication(authentication);			
		}
		}
		catch(JwtException | IllegalArgumentException e) {
			 // Invalid or expired JWT
            SecurityContextHolder.clearContext();
			
		}
        // 8. Continue filter chain
		filterChain.doFilter(request, response);
	}
	
	

}
