package com.shopease.demo.service;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.shopease.demo.entity.Customer;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {
	
	private final SecretKey secretKey;
	private final long expiration;
	public JwtService(@Value("${jwt.secret}") String secret,@Value("${jwt.expiration}") long expiration) {
		this.expiration=expiration;
		this.secretKey=Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
	}
	public String generateToken(Customer customer) {
		  Date currentDate = new Date();
		Date expirationDate=new Date(
				currentDate.getTime()+expiration);
		
		return Jwts.builder()
				.subject(String.valueOf(customer.getId()))
				.claim("role","CUSTOMER")
				.issuedAt(currentDate)
				.expiration(expirationDate)
				.signWith(secretKey)
				.compact();
		
		
	}
	// Validate JWT
	public boolean validateToken(String token) {
		try{
			Jwts.parser()
			.verifyWith(secretKey)
			.build()
			.parseSignedClaims(token);
			return true;
		}
		catch(JwtException | IllegalArgumentException e) {
			return false;
		}
	}
	// Extract customer ID from JWT
	public String extractCustomerId(String token) {
		Claims claims=Jwts.parser()
			        	.verifyWith(secretKey)
			        	.build()
			        	.parseSignedClaims(token)
			        	.getPayload();
		return claims.getSubject();
		
	}

}
