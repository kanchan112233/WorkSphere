
package com.worksphere.worksphere.repository;

import com.worksphere.worksphere.model.CompanyRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CompanyRegistrationRepository
        extends JpaRepository<CompanyRegistration, Long> {

    boolean existsBySlug(String slug);

    boolean existsByEmail(String email);

    List<CompanyRegistration> findAllByOrderByCreatedAtDesc();
}
