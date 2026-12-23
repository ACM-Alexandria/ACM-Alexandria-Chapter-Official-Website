package com.acm.acmwebsite.feature.dto;

import com.acm.acmwebsite.feature.enums.ProjectStatus;

// What the home page and the projects list show for each project
public record ProjectCardDto(Long id, String name, String tagline, String logoUrl, ProjectStatus status) {
}
