package com.acm.acmwebsite.feature.entity;

import com.acm.acmwebsite.User_Authentication.entity.User;
import com.acm.acmwebsite.feature.enums.ProjectLinkType;
import com.acm.acmwebsite.feature.enums.ProjectStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.util.ArrayList;
import java.util.List;

// Software built by the chapter. The lists belong to the project and are replaced as a whole on every save.
@Entity
@Table(name = "project")
@Getter
@Setter
@NoArgsConstructor
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(nullable = false, length = 120)
    private String tagline;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    // Plain text columns, so a new status or link type never needs a change to the table
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "varchar(30)")
    private ProjectStatus status;

    @Column(name = "display_order", nullable = false)
    private int displayOrder;

    // Drafts are only visible to the admins
    @Column(nullable = false)
    private boolean published;

    @ElementCollection
    @CollectionTable(name = "project_links", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "list_position")
    private List<Link> links = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "project_features", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "list_position")
    private List<Feature> features = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "project_screenshots", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "list_position")
    @Column(name = "image_url", nullable = false, length = 500)
    private List<String> screenshots = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "project_technologies", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "list_position")
    @Column(name = "technology", nullable = false, length = 40)
    private List<String> technologies = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "project_team", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "list_position")
    private List<TeamMember> team = new ArrayList<>();

    @Embeddable
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Link {
        @Enumerated(EnumType.STRING)
        @Column(name = "link_type", nullable = false, columnDefinition = "varchar(30)")
        private ProjectLinkType type;

        @Column(nullable = false, length = 500)
        private String url;
    }

    @Embeddable
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Feature {
        @Column(nullable = false, length = 80)
        private String title;

        @Column(length = 250)
        private String text;
    }

    @Embeddable
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeamMember {
        // The member's account, when they have one: their name, photo and LinkedIn are then read from it. Deleting the
        // account leaves them on the team under the name below. Eager, so a team is loaded with one query.
        @ManyToOne(fetch = FetchType.EAGER)
        @JoinColumn(name = "user_id")
        @OnDelete(action = OnDeleteAction.SET_NULL)
        private User user;

        @Column(nullable = false)
        private String name;

        @Column(name = "member_role", length = 80)
        private String role;

        @Column(name = "linkedin_url", length = 500)
        private String linkedinUrl;
    }
}
