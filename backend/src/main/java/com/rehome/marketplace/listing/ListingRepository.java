package com.rehome.marketplace.listing;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Sort;

public interface ListingRepository extends JpaRepository<Listing, Long> {

	@Query("""
			select l from Listing l
			where l.status = 'AVAILABLE'
			and (:query = '' or lower(l.title) like lower(concat('%', :query, '%'))
				or lower(l.description) like lower(concat('%', :query, '%'))
				or lower(l.category) like lower(concat('%', :query, '%')))
			and (:category = '' or lower(l.category) = lower(:category))
			""")
	List<Listing> search(@Param("query") String query, @Param("category") String category, Sort sort);
}
