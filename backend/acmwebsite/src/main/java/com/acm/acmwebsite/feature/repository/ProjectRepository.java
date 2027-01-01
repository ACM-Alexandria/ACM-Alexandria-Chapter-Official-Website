package com.acm.acmwebsite.feature.repository;

import com.acm.acmwebsite.feature.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByPublishedTrueOrderByDisplayOrderAscIdAsc();

    List<Project> findAllByOrderByDisplayOrderAscIdAsc();

    Optional<Project> findByIdAndPublishedTrue(Long id);

    Optional<Project> findByNameIgnoreCase(String name);

    @Query("select coalesce(max(p.displayOrder), -1) from Project p")
    int findHighestDisplayOrder();
}
