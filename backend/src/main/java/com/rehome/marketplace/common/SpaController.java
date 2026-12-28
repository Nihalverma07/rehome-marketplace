package com.rehome.marketplace.common;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Sends the React Router pages to index.html when the built frontend is served
 * by Spring Boot as a single production app. API and image paths are not matched.
 */
@Controller
public class SpaController {

	@GetMapping({ "/", "/shop", "/sell", "/saved" })
	public String pages() {
		return "forward:/index.html";
	}

	@GetMapping("/items/{id:[0-9]+}")
	public String itemPage() {
		return "forward:/index.html";
	}
}
