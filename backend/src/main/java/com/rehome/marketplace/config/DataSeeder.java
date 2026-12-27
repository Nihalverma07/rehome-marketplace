package com.rehome.marketplace.config;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.rehome.marketplace.listing.Listing;
import com.rehome.marketplace.listing.ListingRepository;

@Component
public class DataSeeder implements CommandLineRunner {

	private final ListingRepository listings;

	public DataSeeder(ListingRepository listings) {
		this.listings = listings;
	}

	@Override
	public void run(String... args) {
		if (listings.count() > 0) {
			return;
		}

		Instant now = Instant.now();

		save("Cream tufted accent chair", "Furniture", "Good", "189.00", "420.00", "Austin, TX",
				"/items/chair.jpg", "Maya R.", "maya@example.com", true, 86,
				"A soft cream accent chair with a button-tufted back, turned legs and a deep, comfortable seat. The fabric is clean and the frame is sturdy, with only light wear on the feet. It brings a warm touch to a reading corner or bedroom.",
				now.minus(2, ChronoUnit.HOURS));

		save("Mirrorless camera kit with prime lenses", "Electronics", "Like new", "145.00", "310.00", "Portland, OR",
				"/items/camera.jpg", "Theo M.", "theo@example.com", true, 124,
				"A compact mirrorless camera body with a 40mm prime lens and two extra Canon EF primes, plus adapters and caps. The sensor is clean and every mode works as it should. A great little kit for learning photography without spending a fortune.",
				now.minus(5, ChronoUnit.HOURS));

		save("Matte grey arc floor lamp", "Home & Living", "Like new", "64.00", "120.00", "Brooklyn, NY",
				"/items/lamp.jpg", "Nora K.", "nora@example.com", true, 57,
				"A minimalist floor lamp with a matte charcoal shade and a slim, angled stem. It casts a focused pool of light that is ideal beside a sofa or reading chair. Used for one season and in excellent condition with a working bulb included.",
				now.minus(9, ChronoUnit.HOURS));

		save("White Peugeot single-speed city bike", "Sports & Outdoors", "Good", "240.00", "560.00", "Denver, CO",
				"/items/bike.jpg", "Sam W.", "sam@example.com", true, 73,
				"A lightweight white Peugeot single-speed bike with a brown saddle, bullhorn bars and fresh tyres. The drivetrain was serviced this month and it rides smoothly. A few small paint chips tell its story, but it is ready for city commutes or weekend rides.",
				now.minus(1, ChronoUnit.DAYS));

		save("Bundle of vintage portrait photographs", "Collectibles", "Good", "55.00", "110.00", "Nashville, TN",
				"/items/vinyl.jpg", "Jules P.", "jules@example.com", true, 41,
				"A bundle of 25 original vintage portrait photographs collected from flea markets across the Midwest. Lovely sepia tones, deckled edges and handwritten notes on the back. A wonderful set for collage artists, collectors or anyone who loves old stories.",
				now.minus(1, ChronoUnit.DAYS).minus(4, ChronoUnit.HOURS));

		save("Rose-gold minimal wristwatch", "Fashion", "Like new", "210.00", "395.00", "Chicago, IL",
				"/items/watch.jpg", "Amara D.", "amara@example.com", true, 96,
				"A clean, modern wristwatch with a rose-gold case, white dial and soft taupe leather strap. The quartz movement keeps good time and the strap shows very little wear. No box, but it arrives in a protective pouch, ready to gift or wear.",
				now.minus(2, ChronoUnit.DAYS));

		save("Acoustic dreadnought guitar", "Books & Music", "Good", "130.00", "299.00", "Seattle, WA",
				"/items/guitar.jpg", "Eli S.", "eli@example.com", true, 62,
				"A full-size dreadnought acoustic with a warm, balanced tone. Recently restrung and set up. There is a small cosmetic scratch on the lower bout, shown in the photo, with no cracks or repairs. Comes with a padded gig bag.",
				now.minus(2, ChronoUnit.DAYS).minus(6, ChronoUnit.HOURS));

		save("Startup and business book bundle", "Books & Music", "Good", "28.00", "90.00", "Boston, MA",
				"/items/books.jpg", "Priya N.", "priya@example.com", true, 35,
				"Eight popular business and startup books, including Zero to One, Ego Is the Enemy, The Obstacle Is the Way and The Startup Owner's Manual. Clean pages, unbroken spines and only gentle shelf wear. A great starter library for a founder or product thinker.",
				now.minus(3, ChronoUnit.DAYS));

		save("Studio wireless headphones", "Electronics", "Like new", "98.00", "249.00", "San Diego, CA",
				"/items/headphones.jpg", "Leo T.", "leo@example.com", false, 44,
				"Over-ear wireless headphones with active noise cancelling and long battery life. The ear cushions are clean and Bluetooth pairing is quick. Includes a protective case and charging cable.",
				now.minus(4, ChronoUnit.DAYS));

		save("Black leather biker jacket", "Fashion", "Good", "48.00", "140.00", "Minneapolis, MN",
				"/items/jacket.jpg", "Cleo B.", "cleo@example.com", false, 29,
				"A classic black biker jacket with silver hardware, notched lapels and zip pockets. The leather is soft and broken in. No rips or stains. Fits like a modern medium and layers well over a hoodie or knit.",
				now.minus(5, ChronoUnit.DAYS));

		save("Emerald velvet three-seat sofa", "Furniture", "Good", "320.00", "899.00", "Raleigh, NC",
				"/items/sofa.jpg", "Hana L.", "hana@example.com", false, 51,
				"A deep emerald velvet sofa with bolster cushions and tapered wooden legs. The cushions are plump and the frame is solid. Very light wear on the seat. Measures 200cm wide and makes a bold, cozy centrepiece for a living room.",
				now.minus(6, ChronoUnit.DAYS));

		save("Tan leather three-seat sofa", "Furniture", "Good", "360.00", "980.00", "Santa Fe, NM",
				"/items/leather-sofa.jpg", "Marco V.", "marco@example.com", false, 22,
				"A relaxed tan leather sofa with feather-filled cushions, slim black legs and a soft, lived-in finish. The leather is intact with a natural patina. Measures 210cm wide. A comfortable, stylish piece for a family room or studio.",
				now.minus(7, ChronoUnit.DAYS));
	}

	private void save(String title, String category, String condition, String price, String originalPrice,
			String location, String imageUrl, String sellerName, String sellerEmail, boolean featured, int views,
			String description, Instant createdAt) {
		Listing listing = new Listing();
		listing.setTitle(title);
		listing.setCategory(category);
		listing.setCondition(condition);
		listing.setPrice(new BigDecimal(price));
		listing.setOriginalPrice(new BigDecimal(originalPrice));
		listing.setLocation(location);
		listing.setImageUrl(imageUrl);
		listing.setSellerName(sellerName);
		listing.setSellerEmail(sellerEmail);
		listing.setFeatured(featured);
		listing.setViews(views);
		listing.setDescription(description);
		listing.setCreatedAt(createdAt);
		listing.setStatus("AVAILABLE");
		listings.save(listing);
	}
}
