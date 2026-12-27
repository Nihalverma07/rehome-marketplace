package com.rehome.marketplace.listing;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ListingRequest(
		@NotBlank(message = "Title is required")
		@Size(max = 140, message = "Title must be 140 characters or less")
		String title,

		@NotBlank(message = "Description is required")
		@Size(min = 20, max = 4000, message = "Description must be between 20 and 4000 characters")
		String description,

		@NotNull(message = "Price is required")
		@DecimalMin(value = "0.01", message = "Price must be at least 0.01")
		@Digits(integer = 8, fraction = 2, message = "Price can have up to 2 decimal places")
		BigDecimal price,

		@DecimalMin(value = "0.01", message = "Original price must be at least 0.01")
		@Digits(integer = 8, fraction = 2, message = "Original price can have up to 2 decimal places")
		BigDecimal originalPrice,

		@NotBlank(message = "Category is required")
		String category,

		@NotBlank(message = "Condition is required")
		String condition,

		@NotBlank(message = "Location is required")
		@Size(max = 100, message = "Location must be 100 characters or less")
		String location,

		@NotBlank(message = "Photo is required")
		@Size(max = 1000, message = "Photo URL is too long")
		String imageUrl,

		@NotBlank(message = "Seller name is required")
		@Size(max = 80, message = "Seller name must be 80 characters or less")
		String sellerName,

		@NotBlank(message = "Seller email is required")
		@Email(message = "Enter a valid email address")
		@Size(max = 160, message = "Email must be 160 characters or less")
		String sellerEmail) {
}
