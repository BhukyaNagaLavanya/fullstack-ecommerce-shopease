
package com.shopease.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shopease.demo.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

    // Find all products belonging to a category
    List<Product> findByCategoryIgnoreCase(String category);

    // Find products belonging to a particular category and subcategory
    List<Product> findByCategoryIgnoreCaseAndSubcategoryIgnoreCase(
            String category,
            String subcategory
    );
}
