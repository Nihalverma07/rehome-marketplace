package com.rehome.marketplace.listing;

import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ListingService {

	public static final Set<String> CATEGORIES = Set.of(
			"Furniture",
			"Electronics",
			"Fashion",
			"Home & Living",
			"Books & Music",
			"Sports & Outdoors",
			"Collectibles",
			"Other");

	public static final Set<String> CONDITIONS = Set.of(
			"Like new",
			"Good",
			"Fair",
			"For parts");

	private final ListingRepository listings;
	private final InquiryRepository inquiries;

	public ListingService(ListingRepository listings, InquiryRepository inquiries) {
		this.listings = listings;
		this.inquiries = inquiries;
	}

	@Transactional(readOnly = true)
	public List<Listing> search(String query, String category, String sort, Boolean featured) {
		String q = query == null ? "" : query.trim();
		String c = category == null ? "" : category.trim();

		Sort order = switch (sort == null ? "" : sort) {
			case "price-asc" -> Sort.by(Sort.Direction.ASC, "price");
			case "price-desc" -> Sort.by(Sort.Direction.DESC, "price");
			default -> Sort.by(Sort.Direction.DESC, "createdAt");
		};

		return listings.search(q, c, order).stream()
				.filter(listing -> featured == null || listing.isFeatured() == featured)
				.toList();
	}

	@Transactional
	public Listing getAndCountView(Long id) {
		Listing listing = find(id);
		listing.setViews(listing.getViews() + 1);
		return listing;
	}

	@Transactional(readOnly = true)
	public Listing find(Long id) {
		return listings.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "This listing could not be found."));
	}

	@Transactional
	public Listing create(ListingRequest request) {
		String category = request.category().trim();
		String condition = request.condition().trim();

		if (!CATEGORIES.contains(category)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a valid category.");
		}
		if (!CONDITIONS.contains(condition)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a valid condition.");
		}
		if (request.originalPrice() != null && request.originalPrice().compareTo(request.price()) < 0) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Original price cannot be lower than the asking price.");
		}

		Listing listing = new Listing();
		listing.setTitle(request.title().trim());
		listing.setDescription(request.description().trim());
		listing.setPrice(request.price());
		listing.setOriginalPrice(request.originalPrice());
		listing.setCategory(category);
		listing.setCondition(condition);
		listing.setLocation(request.location().trim());
		listing.setImageUrl(request.imageUrl().trim());
		listing.setSellerName(request.sellerName().trim());
		listing.setSellerEmail(request.sellerEmail().trim().toLowerCase());
		listing.setFeatured(false);
		listing.setStatus("AVAILABLE");
		listing.setViews(1);
		return listings.save(listing);
	}

	@Transactional
	public Inquiry createInquiry(Long listingId, InquiryRequest request) {
		Listing listing = find(listingId);

		Inquiry inquiry = new Inquiry();
		inquiry.setListing(listing);
		inquiry.setBuyerName(request.name().trim());
		inquiry.setBuyerEmail(request.email().trim().toLowerCase());
		inquiry.setMessage(request.message().trim());
		return inquiries.save(inquiry);
	}
}
