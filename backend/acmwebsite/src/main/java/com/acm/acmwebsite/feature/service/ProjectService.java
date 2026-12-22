package com.acm.acmwebsite.feature.service;

import com.acm.acmwebsite.core.constants.CacheNames;
import com.acm.acmwebsite.feature.dto.ProjectCardDto;
import com.acm.acmwebsite.feature.dto.ProjectDto;
import com.acm.acmwebsite.feature.entity.Project;
import com.acm.acmwebsite.feature.exception.DuplicateProjectNameException;
import com.acm.acmwebsite.feature.exception.ResourceNotFoundException;
import com.acm.acmwebsite.feature.repository.ProjectRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.function.Function;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    @Cacheable(value = CacheNames.PROJECTS, key = "'published'")
    @Transactional(readOnly = true)
    public List<ProjectCardDto> getPublishedProjects() {
        return projectRepository.findByPublishedTrueOrderByDisplayOrderAscIdAsc().stream()
                .map(p -> new ProjectCardDto(p.getId(), p.getName(), p.getTagline(), p.getLogoUrl(), p.getStatus()))
                .toList();
    }

    @Cacheable(value = CacheNames.PROJECTS, key = "#id")
    @Transactional(readOnly = true)
    public ProjectDto getPublishedProject(Long id) {
        return projectRepository.findByIdAndPublishedTrue(id).map(this::toDto).orElseThrow(() -> notFound(id));
    }

    // Drafts included: for the admin panel only
    @Transactional(readOnly = true)
    public List<ProjectDto> getAllProjects() {
        return projectRepository.findAllByOrderByDisplayOrderAscIdAsc().stream().map(this::toDto).toList();
    }

    @CacheEvict(value = CacheNames.PROJECTS, allEntries = true)
    @Transactional
    public ProjectDto createProject(ProjectDto dto) {
        Project project = new Project();
        copyFields(dto, project);
        project.setDisplayOrder(projectRepository.findHighestDisplayOrder() + 1);
        return toDto(projectRepository.save(project));
    }

    @CacheEvict(value = CacheNames.PROJECTS, allEntries = true)
    @Transactional
    public ProjectDto updateProject(Long id, ProjectDto dto) {
        Project project = findProject(id);
        copyFields(dto, project);
        return toDto(projectRepository.save(project));
    }

    @CacheEvict(value = CacheNames.PROJECTS, allEntries = true)
    @Transactional
    public void deleteProject(Long id) {
        projectRepository.delete(findProject(id));
    }

    // ids are the projects in their new order
    @CacheEvict(value = CacheNames.PROJECTS, allEntries = true)
    @Transactional
    public void reorderProjects(List<Long> ids) {
        for (int i = 0; i < ids.size(); i++) {
            findProject(ids.get(i)).setDisplayOrder(i);
        }
    }

    private Project findProject(Long id) {
        return projectRepository.findById(id).orElseThrow(() -> notFound(id));
    }

    private ResourceNotFoundException notFound(Long id) {
        return new ResourceNotFoundException("Project with id " + id + " does not exist.");
    }

    private void copyFields(ProjectDto dto, Project project) {
        String name = dto.name().trim();
        projectRepository.findByNameIgnoreCase(name)
                .filter(other -> !other.getId().equals(project.getId()))
                .ifPresent(other -> {
                    throw new DuplicateProjectNameException(name);
                });

        project.setName(name);
        project.setTagline(dto.tagline().trim());
        project.setDescription(trimToNull(dto.description()));
        project.setLogoUrl(trimToNull(dto.logoUrl()));
        project.setStatus(dto.status());
        project.setPublished(dto.published());
        replace(project.getLinks(), dto.links(), l -> new Project.Link(l.type(), l.url().trim()));
        replace(project.getFeatures(), dto.features(),
                f -> new Project.Feature(f.title().trim(), trimToNull(f.text())));
        replace(project.getScreenshots(), dto.screenshots(), String::trim);
        replace(project.getTechnologies(), dto.technologies(), String::trim);
        replace(project.getTeam(), dto.team(),
                m -> new Project.TeamMember(m.name().trim(), trimToNull(m.role()), trimToNull(m.linkedinUrl())));
    }

    private <S, T> void replace(List<T> target, List<S> source, Function<S, T> convert) {
        target.clear();
        if (source != null) {
            source.stream().map(convert).forEach(target::add);
        }
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private ProjectDto toDto(Project p) {
        return new ProjectDto(p.getId(), p.getName(), p.getTagline(), p.getDescription(), p.getLogoUrl(),
                p.getStatus(), p.isPublished(),
                p.getLinks().stream().map(l -> new ProjectDto.Link(l.getType(), l.getUrl())).toList(),
                p.getFeatures().stream().map(f -> new ProjectDto.Feature(f.getTitle(), f.getText())).toList(),
                List.copyOf(p.getScreenshots()),
                List.copyOf(p.getTechnologies()),
                p.getTeam().stream()
                        .map(m -> new ProjectDto.TeamMember(m.getName(), m.getRole(), m.getLinkedinUrl())).toList());
    }
}
