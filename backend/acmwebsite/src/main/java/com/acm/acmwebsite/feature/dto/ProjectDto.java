package com.acm.acmwebsite.feature.dto;

import com.acm.acmwebsite.feature.enums.ProjectLinkType;
import com.acm.acmwebsite.feature.enums.ProjectStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

// A project with everything shown on its page. Also what the admin form sends; id is ignored there.
public record ProjectDto(
        Long id,

        @NotBlank(message = "Project name is required")
        @Size(max = 80, message = "Project name can be up to 80 characters")
        String name,

        @NotBlank(message = "Short description is required")
        @Size(max = 120, message = "Short description can be up to 120 characters")
        String tagline,

        @Size(max = 10000, message = "About text can be up to 10,000 characters")
        String description,

        @Pattern(regexp = WEB_URL_OR_EMPTY, message = "Logo must be a web address")
        @Size(max = 500, message = "Logo address is too long")
        String logoUrl,

        @NotNull(message = "Status is required")
        ProjectStatus status,

        boolean published,

        @Size(max = 10, message = "Up to 10 links are allowed")
        List<@Valid @NotNull Link> links,

        @Size(max = 20, message = "Up to 20 features are allowed")
        List<@Valid @NotNull Feature> features,

        @Size(max = 12, message = "Up to 12 screenshots are allowed")
        List<@NotBlank(message = "Screenshot is missing its image")
             @Pattern(regexp = WEB_URL_OR_EMPTY, message = "Screenshot must be a web address")
             @Size(max = 500, message = "Screenshot address is too long") String> screenshots,

        @Size(max = 20, message = "Up to 20 technologies are allowed")
        List<@NotBlank(message = "Technology name is empty")
             @Size(max = 40, message = "Technology name can be up to 40 characters") String> technologies,

        @Size(max = 60, message = "Up to 60 team members are allowed")
        List<@Valid @NotNull TeamMember> team
) {
    // Only http(s): these addresses become links on the public site
    static final String WEB_URL = "(?i)https?://\\S+";
    static final String WEB_URL_OR_EMPTY = "(" + WEB_URL + ")?";

    public record Link(
            @NotNull(message = "Link type is required")
            ProjectLinkType type,

            @NotBlank(message = "Link address is required")
            @Pattern(regexp = WEB_URL_OR_EMPTY, message = "Links must start with http:// or https://")
            @Size(max = 500, message = "Link address is too long")
            String url
    ) {
    }

    public record Feature(
            @NotBlank(message = "Feature name is required")
            @Size(max = 80, message = "Feature name can be up to 80 characters")
            String title,

            @Size(max = 250, message = "Feature description can be up to 250 characters")
            String text
    ) {
    }

    // With a userId, the name, photo and LinkedIn are the ones on that account. Visitors never receive the userId.
    public record TeamMember(
            UUID userId,

            @NotBlank(message = "Team member name is required")
            @Size(max = 255, message = "Team member name is too long")
            String name,

            @Size(max = 80, message = "Team member role can be up to 80 characters")
            String role,

            @Pattern(regexp = WEB_URL_OR_EMPTY, message = "LinkedIn address must start with http:// or https://")
            @Size(max = 500, message = "LinkedIn address is too long")
            String linkedinUrl,

            // Only sent to the site; ignored when saving
            String imageUrl
    ) {
    }
}
