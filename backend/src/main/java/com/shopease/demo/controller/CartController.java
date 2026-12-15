package com.shopease.demo.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.shopease.demo.dto.CartAddRequestDTO;
import com.shopease.demo.dto.CartItemResponseDTO;
import com.shopease.demo.dto.CartQuantityRequestDTO;
import com.shopease.demo.service.CartService;

@RestController
@RequestMapping("/api/cart")
public class CartController {
	 private final CartService cartService;

	    public CartController(CartService cartService) {
	        this.cartService = cartService;
	    }

	    // Get logged-in customer's cart
	    @GetMapping
	    public ResponseEntity<List<CartItemResponseDTO>> getCart(Authentication authentication){
	    	Long customerId=Long.valueOf(authentication.getName());
	    	List<CartItemResponseDTO> cartItems=cartService.getCart(customerId);
	    	return ResponseEntity.ok(cartItems);
	    }
	   // Add product to cart
	    @PostMapping("/items")
	    public ResponseEntity<String> addToCart(@RequestBody CartAddRequestDTO request,Authentication authentication){

	        Long customerId = Long.valueOf(authentication.getName());
	        cartService.addToCart(customerId, request.getProductId());
	        return ResponseEntity.ok("Product added to cart successfully");
	    }
    	 // Update product quantity
         @PutMapping("/items/{cartItemId}")
         public ResponseEntity<String> updateQuantity(@PathVariable Long cartItemId, @RequestBody CartQuantityRequestDTO request, Authentication authentication){
        	 Long customerId = Long.valueOf(authentication.getName());

             cartService.updateQuantity(
                     customerId,
                     cartItemId,
                     request.getQuantity()
             );

             return ResponseEntity.ok("Cart quantity updated successfully");
         }
        // Remove product from cart
         @DeleteMapping("/items/{cartItemId}")
         public ResponseEntity<String> removeItem(
                 @PathVariable Long cartItemId,
                 Authentication authentication) {

             Long customerId = Long.valueOf(authentication.getName());

             cartService.removeItem(customerId, cartItemId);

             return ResponseEntity.ok("Product removed from cart successfully");
         }
         // Clear customer's cart
         @DeleteMapping
         public ResponseEntity<String> clearCart(
                 Authentication authentication) {

             Long customerId = Long.valueOf(authentication.getName());

             cartService.clearCart(customerId);

             return ResponseEntity.ok("Cart cleared successfully");
         }

}
