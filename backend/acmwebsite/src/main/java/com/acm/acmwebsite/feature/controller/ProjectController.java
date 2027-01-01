package com.acm.acmwebsite.feature.controller;

import com.acm.acmwebsite.feature.dto.ProjectCardDto;
import com.acm.acmwebsite.feature.dto.ProjectDto;
import com.acm.acmwebsite.feature.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    // Everyone who can open the admin panel
    private static final String CAN_MANAGE =
            "hasAnyRole('SUPER_ADMIN', 'ACM_HIGH_BOARD', 'ACM_COMMITTEE_BOARD', 'ACM_CLUB_BOARD')";

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<List<ProjectCardDto>> getPublishedProjects() {
        return ResponseEntity.ok(projectService.getPublishedProjects());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDto> getPublishedProject(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getPublishedProject(id));
    }

    @GetMapping("/manage")
    @PreAuthorize(CAN_MANAGE)
    public ResponseEntity<List<ProjectDto>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    @PostMapping
    @PreAuthorize(CAN_MANAGE)
    public ResponseEntity<ProjectDto> createProject(@Valid @RequestBody ProjectDto project) {
        return ResponseEntity.status(HttpStatus.CREATED).body(projectService.createProject(project));
    }

    @PutMapping("/{id}")
    @PreAuthorize(CAN_MANAGE)
    public ResponseEntity<ProjectDto> updateProject(@PathVariable Long id, @Valid @RequestBody ProjectDto project) {
        return ResponseEntity.ok(projectService.updateProject(id, project));
    }

    @PutMapping("/reorder")
    @PreAuthorize(CAN_MANAGE)
    public ResponseEntity<Void> reorderProjects(@RequestBody List<Long> ids) {
        projectService.reorderProjects(ids);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize(CAN_MANAGE)
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }
}
