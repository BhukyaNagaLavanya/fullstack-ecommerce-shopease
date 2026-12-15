
package com.shopease.demo.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.shopease.demo.entity.Product;
import com.shopease.demo.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    // Get products by main category
    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategoryIgnoreCase(category);
    }

    // Get products by category and subcategory
    public List<Product> getProductsBySubcategory(
            String category, String subcategory) {

        return productRepository
                .findByCategoryIgnoreCaseAndSubcategoryIgnoreCase(
                        category, subcategory);
    }

    public Product addProduct(Product product) {
        return productRepository.save(product);
    }

    public Product updatedProduct(Long id, Product updatedProduct) {
        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        existingProduct.setName(updatedProduct.getName());
        existingProduct.setDescription(updatedProduct.getDescription());
        existingProduct.setPrice(updatedProduct.getPrice());
        existingProduct.setOriginalPrice(updatedProduct.getOriginalPrice());
        existingProduct.setRating(updatedProduct.getRating());
        existingProduct.setCategory(updatedProduct.getCategory());
        existingProduct.setSubcategory(updatedProduct.getSubcategory());
        existingProduct.setImage(updatedProduct.getImage());
        existingProduct.setStockQuantity(updatedProduct.getStockQuantity());

        return productRepository.save(existingProduct);
    }

    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        productRepository.delete(product);
    }

    // Add multiple products at once
    public List<Product> addProducts(List<Product> products) {
        return productRepository.saveAll(products);
    }

    // Update images of existing products in bulk
    @Transactional
    public List<Product> updateProductImages(List<Product> products) {

        if (products == null || products.isEmpty()) {
            throw new IllegalArgumentException("Product list cannot be empty");
        }

        List<Product> productsToUpdate = new ArrayList<>();

        for (Product product : products) {

            if (product.getId() == null) {
                throw new IllegalArgumentException(
                        "Every product must have an existing product ID");
            }

            if (product.getImage() == null || product.getImage().isBlank()) {
                throw new IllegalArgumentException(
                        "Image URL cannot be empty for product ID: " + product.getId());
            }

            Product existingProduct = productRepository.findById(product.getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Product not found with ID: " + product.getId()));

            existingProduct.setImage(product.getImage());

            productsToUpdate.add(existingProduct);
        }

        return productRepository.saveAll(productsToUpdate);
    }
}
