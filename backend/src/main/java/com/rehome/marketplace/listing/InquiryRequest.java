package com.rehome.marketplace.listing;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record InquiryRequest(
		@NotBlank(message = "Your name is required")
		@Size(max = 80, message = "Name must be 80 characters or less")
		String name,

		@NotBlank(message = "Your email is required")
		@Email(message = "Enter a valid email address")
		@Size(max = 160, message = "Email must be 160 characters or less")
		String email,

		@NotBlank(message = "A message is required")
		@Size(min = 10, max = 2000, message = "Message must be between 10 and 2000 characters")
		String message) {
}
