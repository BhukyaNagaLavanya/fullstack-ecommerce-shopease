package com.shopease.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.shopease.demo.dto.CartItemResponseDTO;
import com.shopease.demo.entity.Cart;
import com.shopease.demo.entity.CartItem;
import com.shopease.demo.entity.Customer;
import com.shopease.demo.entity.Product;
import com.shopease.demo.repository.CartItemRepository;
import com.shopease.demo.repository.CartRepository;
import com.shopease.demo.repository.CustomerRepository;
import com.shopease.demo.repository.ProductRepository;

@Service
public class CartService {
	 	private final CartRepository cartRepository;
	    private final CartItemRepository cartItemRepository;
	    private final CustomerRepository customerRepository;
	    private final ProductRepository productRepository;

	    public CartService(
	            CartRepository cartRepository,
	            CartItemRepository cartItemRepository,
	            CustomerRepository customerRepository,
	            ProductRepository productRepository) {

	        this.cartRepository = cartRepository;
	        this.cartItemRepository = cartItemRepository;
	        this.customerRepository = customerRepository;
	        this.productRepository = productRepository;
	    }
	    
	    @Transactional
	    public void addToCart(Long customerId,Long productId) {
	    	// Find the logged-in customer
	    	Customer customer=customerRepository.findById(customerId)
	    			.orElseThrow(()->new RuntimeException("Customer not found"));
	    	// Find the product
	    	Product product=productRepository.findById(productId)
	    			.orElseThrow(() -> new RuntimeException("Product not found"));
	    	 // Find customer's cart or create a new one
	    	Cart cart=cartRepository.findByCustomerId(customerId)
	    			.orElseGet(()->{
	    				Cart newCart=new Cart();
	    				newCart.setCustomer(customer);
	    				return cartRepository.save(newCart);
	    				
	    			});
	    	 // Check whether the product already exists in the cart
	    	 CartItem cartItem=cartItemRepository.findByCartId(cart.getId())
	    			 .stream()
	    			 .filter(item->item.getProduct().getId().equals(productId))
	    			 .findFirst()
	    			 .orElse(null);
	    	 if(cartItem!=null) {
	    		 cartItem.setQuantity(cartItem.getQuantity()+1);
	    	 }
	    	 else {
	    		 cartItem=new CartItem();
	    		 cartItem.setCart(cart);
	    		 cartItem.setProduct(product);
	    		 cartItem.setQuantity(1);
	    	 }
	    	 cartItemRepository.save(cartItem);
	    			
	    }
	    
	    @Transactional(readOnly=true)
	    public List<CartItemResponseDTO> getCart(Long customerId){
	    	//Find the customers cart
	    	Cart cart=cartRepository.findByCustomerId(customerId)
	    			.orElse(null);
	    	if(cart==null) {
	    		return List.of();
	    	}
	    	// Get all items from this cart
	    	List<CartItem> cartItems=cartItemRepository.findByCartId(cart.getId());
	    	 // Convert CartItem entities into DTOs
	    	return cartItems.stream().map(item->{
	    		CartItemResponseDTO dto=new CartItemResponseDTO();
	    		dto.setId(item.getId());
	    		dto.setImage(item.getProduct().getImage());
	    		dto.setName(item.getProduct().getName());
	    		dto.setPrice(item.getProduct().getPrice());
	    		dto.setProductId(item.getProduct().getId());
	    		dto.setQuantity(item.getQuantity());
	    		dto.setSubtotal(
	    				item.getProduct().getPrice()
	    				.multiply(java.math.BigDecimal.valueOf(item.getQuantity()))
	    				);
	    		return dto;
	    		
	    	}).toList();
	    	
	    	
	    }
	    
	    @Transactional
	    public void updateQuantity(Long customerId,Long cartItemId,Integer quantity) {
	    	 // Find the customer's cart
	    	Cart cart=cartRepository.findByCustomerId(customerId)
	    			.orElseThrow(()->new RuntimeException("Cart not found"));
	    	CartItem cartItem=cartItemRepository.findById(cartItemId)
	    			.orElseThrow(()->new RuntimeException("Cart item not found"));
	    	if(!cartItem.getCart().getId().equals(cart.getId())) {
	    		throw new RuntimeException("Cart item does not belong to this customer");
	    	}
	    	if(quantity<=0) {
	    		 throw new RuntimeException("Quantity must be greater than zero");
	    	}
	    	cartItem.setQuantity(quantity);
	    	cartItemRepository.save(cartItem);
	    	
	    }
	    @Transactional
	    public void removeItem(Long customerId, Long cartItemId) {

	        // Find the customer's cart
	        Cart cart = cartRepository.findByCustomerId(customerId)
	                .orElseThrow(() -> new RuntimeException("Cart not found"));

	        // Find the cart item
	        CartItem cartItem = cartItemRepository.findById(cartItemId)
	                .orElseThrow(() -> new RuntimeException("Cart item not found"));

	        // Check whether this item belongs to the customer's cart
	        if (!cartItem.getCart().getId().equals(cart.getId())) {
	            throw new RuntimeException("Cart item does not belong to this customer");
	        }

	        // Delete the item
	        cartItemRepository.delete(cartItem);
	    }
	    @Transactional
	    public void clearCart(Long customerId) {

	        // Find the customer's cart
	        Cart cart = cartRepository.findByCustomerId(customerId)
	                .orElse(null);

	        // If no cart exists, nothing to clear
	        if (cart == null) {
	            return;
	        }

	        // Get all items belonging to this cart
	        List<CartItem> cartItems =
	                cartItemRepository.findByCartId(cart.getId());

	        // Delete all cart items
	        cartItemRepository.deleteAll(cartItems);
	    }
	    

}
