package com.rehome.marketplace.listing;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/listings")
public class ListingController {

	private final ListingService service;

	public ListingController(ListingService service) {
		this.service = service;
	}

	@GetMapping
	public List<Listing> list(
			@RequestParam(required = false) String search,
			@RequestParam(required = false) String category,
			@RequestParam(required = false, defaultValue = "newest") String sort,
			@RequestParam(required = false) Boolean featured) {
		return service.search(search, category, sort, featured);
	}

	@GetMapping("/{id}")
	public Listing get(@PathVariable Long id) {
		return service.getAndCountView(id);
	}

	@PostMapping
	public ResponseEntity<Listing> create(@Valid @RequestBody ListingRequest request) {
		return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
	}

	@PostMapping("/{id}/inquiries")
	public ResponseEntity<Map<String, Object>> inquire(
			@PathVariable Long id,
			@Valid @RequestBody InquiryRequest request) {
		Inquiry inquiry = service.createInquiry(id, request);
		return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
				"id", inquiry.getId(),
				"message", "Your message was sent to the seller."));
	}
}
