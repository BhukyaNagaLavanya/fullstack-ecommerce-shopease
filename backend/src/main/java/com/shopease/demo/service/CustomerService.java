package com.shopease.demo.service;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.shopease.demo.dto.CustomerProfileDTO;
import com.shopease.demo.dto.LoginRequestDTO;
import com.shopease.demo.dto.SignupRequestDTO;
import com.shopease.demo.entity.Customer;
import com.shopease.demo.repository.CustomerRepository;

@Service
public class CustomerService {
	private final CustomerRepository customerRepository;
	private final PasswordEncoder passwordEncoder;
	
	public CustomerService(CustomerRepository customerRepository,PasswordEncoder passwordEncoder) {
		this.customerRepository=customerRepository;
		this.passwordEncoder=passwordEncoder;
		
	}
	public Customer signup(SignupRequestDTO request) {
		if(customerRepository.existsByEmail(request.getEmail())) {
			throw new ResponseStatusException(
					HttpStatus.CONFLICT,
					"Email is already registered");
		}
		Customer customer=new Customer();
		customer.setFullName(request.getFullName());
		customer.setEmail(request.getEmail());
		customer.setMobile(request.getMobile());
		customer.setPassword(
				passwordEncoder.encode(request.getPassword())
				);
		return customerRepository.save(customer);
	}
	public Customer login(LoginRequestDTO request) {
		Customer customer=customerRepository.findByEmail(request.getEmail())
				.orElseThrow(()->new ResponseStatusException
						(HttpStatus.UNAUTHORIZED,"Invalid email or password"));
		boolean passwordMatches=passwordEncoder.matches(request.getPassword(), customer.getPassword());
		if(!passwordMatches) {
			throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
		}
		return customer;
		
	}
	public CustomerProfileDTO getProfile() {

	    // Get the currently authenticated customer
	    Authentication authentication =
	            SecurityContextHolder.getContext().getAuthentication();

	    // Get customer ID stored in JWT authentication
	    String customerId = authentication.getName();

	    // Find customer using ID
	    Customer customer = customerRepository.findById(
	            Long.valueOf(customerId)
	    ).orElseThrow(() -> new ResponseStatusException(
	            HttpStatus.NOT_FOUND,
	            "Customer not found"
	    ));

	    // Convert Customer entity into DTO
	    CustomerProfileDTO response = new CustomerProfileDTO();

	    response.setId(customer.getId());
	    response.setFullName(customer.getFullName());
	    response.setEmail(customer.getEmail());
	    response.setMobile(customer.getMobile());
	    response.setProfileImage(
	    	    customer.getProfileImage() == null
	    	        ? null
	    	        : "/uploads/" + customer.getProfileImage()
	    	);

	    return response;
	}

	
	//Upload customers profile image
	public String uploadProfileImage(MultipartFile file) {
		Authentication authentication=SecurityContextHolder.getContext().getAuthentication();
		Long customerId=Long.valueOf(authentication.getName());
		Customer customer=customerRepository.findById(customerId)
				.orElseThrow(()->new ResponseStatusException(
						HttpStatus.NOT_FOUND,"Customer not found")
						);
		if(file==null||file.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Please select an image");
		}
		String contentType = file.getContentType();

		if (contentType == null ||
		    !contentType.matches("image/(jpeg|png|gif|webp)")) {

		    throw new ResponseStatusException(
		        HttpStatus.BAD_REQUEST,
		        "Only JPG, PNG, GIF and WebP images are allowed"
		    );
		}
		String extension = switch (contentType) {
	    case "image/jpeg" -> ".jpg";
	    case "image/png" -> ".png";
	    case "image/gif" -> ".gif";
	    case "image/webp" -> ".webp";
	    default -> throw new ResponseStatusException(
	        HttpStatus.BAD_REQUEST,
	        "Unsupported image format"
	    );
	};
		String fileName=UUID.randomUUID()+extension;
		try {
			Path uploadDirectory=Path.of("uploads").toAbsolutePath().normalize();
			Files.createDirectories(uploadDirectory);
			Path destination=uploadDirectory.resolve(fileName);
			Files.copy(file.getInputStream(), destination,StandardCopyOption.REPLACE_EXISTING);
			customer.setProfileImage(fileName);
			customerRepository.save(customer);
			return fileName;
			
		}
		catch(IOException error) {
			throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to save profile image"
            );
		}
		
		
	}
}
