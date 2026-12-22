package com.acm.acmwebsite.feature.service;

import com.acm.acmwebsite.User_Authentication.entity.User;
import com.acm.acmwebsite.User_Authentication.repository.UserRepository;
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
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    public ProjectService(ProjectRepository projectRepository, UserRepository userRepository) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    @Cacheable(value = CacheNames.PROJECTS, key = "'published'")
    @Transactional(readOnly = true)
    public List<ProjectCardDto> getPublishedProjects() {
        return projectRepository.findByPublishedTrueOrderByDisplayOrderAscIdAsc().stream()
                .map(p -> new ProjectCardDto(p.getId(), p.getName(), p.getTagline(), p.getLogoUrl(), p.getStatus()))
                .toList();
    }

    // Not cached: the team shows what is on the members' accounts, which they can change at any time
    @Transactional(readOnly = true)
    public ProjectDto getPublishedProject(Long id) {
        return projectRepository.findByIdAndPublishedTrue(id).map(p -> toDto(p, false)).orElseThrow(() -> notFound(id));
    }

    // Drafts included: for the admin panel only
    @Transactional(readOnly = true)
    public List<ProjectDto> getAllProjects() {
        return projectRepository.findAllByOrderByDisplayOrderAscIdAsc().stream().map(p -> toDto(p, true)).toList();
    }

    @CacheEvict(value = CacheNames.PROJECTS, allEntries = true)
    @Transactional
    public ProjectDto createProject(ProjectDto dto) {
        Project project = new Project();
        copyFields(dto, project);
        project.setDisplayOrder(projectRepository.findHighestDisplayOrder() + 1);
        return toDto(projectRepository.save(project), true);
    }

    @CacheEvict(value = CacheNames.PROJECTS, allEntries = true)
    @Transactional
    public ProjectDto updateProject(Long id, ProjectDto dto) {
        Project project = findProject(id);
        copyFields(dto, project);
        return toDto(projectRepository.save(project), true);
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
        Map<UUID, User> accounts = findAccounts(dto.team());
        replace(project.getTeam(), dto.team(), m -> toTeamMember(m, accounts));
    }

    private Map<UUID, User> findAccounts(List<ProjectDto.TeamMember> team) {
        if (team == null) {
            return Map.of();
        }
        List<UUID> ids = team.stream().map(ProjectDto.TeamMember::userId).filter(Objects::nonNull).distinct().toList();
        return userRepository.findAllById(ids).stream().collect(Collectors.toMap(User::getId, Function.identity()));
    }

    private Project.TeamMember toTeamMember(ProjectDto.TeamMember member, Map<UUID, User> accounts) {
        String name = member.name().trim();
        if (member.userId() == null) {
            return new Project.TeamMember(null, name, trimToNull(member.role()), trimToNull(member.linkedinUrl()));
        }
        User account = accounts.get(member.userId());
        if (account == null) {
            throw new ResourceNotFoundException(
                    "The account of " + name + " no longer exists. Remove them from the team or type their name instead.");
        }
        return new Project.TeamMember(account, nameOf(account, name), trimToNull(member.role()), null);
    }

    private String nameOf(User account, String otherwise) {
        return account.getName() == null || account.getName().isBlank() ? otherwise : account.getName().trim();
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

    // Account ids are only for the admin form
    private ProjectDto toDto(Project p, boolean forAdmins) {
        return new ProjectDto(p.getId(), p.getName(), p.getTagline(), p.getDescription(), p.getLogoUrl(),
                p.getStatus(), p.isPublished(),
                p.getLinks().stream().map(l -> new ProjectDto.Link(l.getType(), l.getUrl())).toList(),
                p.getFeatures().stream().map(f -> new ProjectDto.Feature(f.getTitle(), f.getText())).toList(),
                List.copyOf(p.getScreenshots()),
                List.copyOf(p.getTechnologies()),
                p.getTeam().stream().map(m -> toDto(m, forAdmins)).toList());
    }

    private ProjectDto.TeamMember toDto(Project.TeamMember member, boolean forAdmins) {
        User account = member.getUser();
        if (account == null) {
            return new ProjectDto.TeamMember(null, member.getName(), member.getRole(), member.getLinkedinUrl(), null);
        }
        return new ProjectDto.TeamMember(forAdmins ? account.getId() : null, nameOf(account, member.getName()),
                member.getRole(), trimToNull(account.getLinkedinUrl()), trimToNull(account.getProfileImageUrl()));
    }
}
