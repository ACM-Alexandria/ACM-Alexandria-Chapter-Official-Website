package com.acm.acmwebsite.integration;

import com.acm.acmwebsite.User_Authentication.entity.User;
import com.acm.acmwebsite.User_Authentication.enums.Role;
import com.acm.acmwebsite.User_Authentication.repository.UserRepository;
import com.acm.acmwebsite.User_Authentication.service.EmailExitanceService;
import com.acm.acmwebsite.core.constants.CacheNames;
import com.acm.acmwebsite.core.service.EmailService;
import com.acm.acmwebsite.core.util.JwtUtil;
import com.acm.acmwebsite.feature.dto.ProjectDto;
import com.acm.acmwebsite.feature.enums.ProjectLinkType;
import com.acm.acmwebsite.feature.enums.ProjectStatus;
import com.acm.acmwebsite.feature.repository.ProjectRepository;
import com.acm.acmwebsite.feature.service.GoogleSheetsService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cache.CacheManager;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@DisplayName("Chapter projects: public list and pages, managed by the super admin and the high board")
class ProjectIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private CacheManager cacheManager;

    @Autowired
    private JwtUtil jwtUtil;

    @MockitoBean
    private EmailService emailService;

    @MockitoBean
    private EmailExitanceService emailExitanceService;

    @MockitoBean
    private GoogleSheetsService googleSheetsService;

    private String highBoard;

    @BeforeEach
    void setUp() {
        clearCache();
        highBoard = tokenFor(Role.ACM_HIGH_BOARD);
    }

    // The database is rolled back after each test but the cache is not
    @AfterEach
    void clearCache() {
        Objects.requireNonNull(cacheManager.getCache(CacheNames.PROJECTS)).clear();
    }

    @Test
    @DisplayName("A saved project comes back in full, with every list in the order it was sent")
    void savedProjectIsShownInFull() throws Exception {
        long id = create(full("TaskStream", true));

        mockMvc.perform(get("/api/projects/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", equalTo("TaskStream")))
                .andExpect(jsonPath("$.status", equalTo("LIVE")))
                .andExpect(jsonPath("$.links[*].type", contains("WEBSITE", "GOOGLE_PLAY", "APP_STORE")))
                .andExpect(jsonPath("$.features[*].title", contains("Reminders", "Tracking")))
                .andExpect(jsonPath("$.screenshots", contains("https://img.test/1.png", "https://img.test/2.png")))
                .andExpect(jsonPath("$.technologies", contains("React", "Java 21")))
                .andExpect(jsonPath("$.team[0].name", equalTo("Member One")));
    }

    @Test
    @DisplayName("Visitors never see drafts, in the list or by address; the admin list has them")
    void draftsAreHidden() throws Exception {
        create(full("Published", true));
        long draft = create(full("Draft", false));

        mockMvc.perform(get("/api/projects"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Published")));
        mockMvc.perform(get("/api/projects/{id}", draft)).andExpect(status().isNotFound());
        mockMvc.perform(as(highBoard, get("/api/projects/manage")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Published", "Draft")));
    }

    @Test
    @DisplayName("Signed-out visitors and accounts without the admin panel can't manage projects")
    void onlyAdminsManage() throws Exception {
        long id = create(full("TaskStream", true));
        String body = json(full("Changed", true));

        for (Role role : List.of(Role.USER, Role.ACM_MEMBER)) {
            String token = tokenFor(role);
            mockMvc.perform(as(token, get("/api/projects/manage"))).andExpect(status().isForbidden());
            mockMvc.perform(as(token, post("/api/projects")).contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isForbidden());
            mockMvc.perform(as(token, put("/api/projects/{id}", id)).contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isForbidden());
            mockMvc.perform(as(token, put("/api/projects/reorder")).contentType(MediaType.APPLICATION_JSON).content("[]"))
                    .andExpect(status().isForbidden());
            mockMvc.perform(as(token, delete("/api/projects/{id}", id))).andExpect(status().isForbidden());
        }
        mockMvc.perform(get("/api/projects/manage")).andExpect(status().is4xxClientError());
        mockMvc.perform(delete("/api/projects/{id}", id)).andExpect(status().is4xxClientError());
        assertThat(projectRepository.findById(id)).get().extracting("name").isEqualTo("TaskStream");
    }

    @Test
    @DisplayName("Everyone who can open the admin panel can manage projects")
    void everyBoardManages() throws Exception {
        for (Role role : List.of(Role.SUPER_ADMIN, Role.ACM_HIGH_BOARD, Role.ACM_COMMITTEE_BOARD, Role.ACM_CLUB_BOARD)) {
            String token = role == Role.ACM_HIGH_BOARD ? highBoard : tokenFor(role);
            String name = "Project of " + role;
            mockMvc.perform(as(token, post("/api/projects")).contentType(MediaType.APPLICATION_JSON).content(json(full(name, false))))
                    .andExpect(status().isCreated());
            long id = projectRepository.findAll().stream().filter(p -> p.getName().equals(name)).findFirst().orElseThrow().getId();
            mockMvc.perform(as(token, get("/api/projects/manage")))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[*].name", contains(name)));
            mockMvc.perform(as(token, put("/api/projects/{id}", id)).contentType(MediaType.APPLICATION_JSON).content(json(full(name, true))))
                    .andExpect(status().isOk());
            mockMvc.perform(as(token, put("/api/projects/reorder")).contentType(MediaType.APPLICATION_JSON).content("[" + id + "]"))
                    .andExpect(status().isNoContent());
            mockMvc.perform(as(token, delete("/api/projects/{id}", id))).andExpect(status().isNoContent());
        }
    }

    @Test
    @DisplayName("Editing replaces the lists and updates what visitors see right away")
    void editReplacesLists() throws Exception {
        long id = create(full("TaskStream", true));
        mockMvc.perform(get("/api/projects/{id}", id)).andExpect(jsonPath("$.links", hasSize(3)));

        ProjectDto edited = new ProjectDto(null, "TaskStream", "New line", null, null, ProjectStatus.COMING_SOON, true,
                List.of(new ProjectDto.Link(ProjectLinkType.APP_STORE, "https://apps.apple.com/app/1")),
                null, List.of(), List.of("Kotlin"), null);
        mockMvc.perform(as(highBoard, put("/api/projects/{id}", id)).contentType(MediaType.APPLICATION_JSON).content(json(edited)))
                .andExpect(status().isOk());
        flush();

        mockMvc.perform(get("/api/projects/{id}", id))
                .andExpect(jsonPath("$.tagline", equalTo("New line")))
                .andExpect(jsonPath("$.links[*].type", contains("APP_STORE")))
                .andExpect(jsonPath("$.features", hasSize(0)))
                .andExpect(jsonPath("$.screenshots", hasSize(0)))
                .andExpect(jsonPath("$.technologies", contains("Kotlin")))
                .andExpect(jsonPath("$.team", hasSize(0)));
        mockMvc.perform(get("/api/projects")).andExpect(jsonPath("$[0].status", equalTo("COMING_SOON")));
    }

    @Test
    @DisplayName("Reordering changes the public order")
    void reorder() throws Exception {
        long first = create(full("First", true));
        long second = create(full("Second", true));
        mockMvc.perform(get("/api/projects")).andExpect(jsonPath("$[*].name", contains("First", "Second")));

        mockMvc.perform(as(highBoard, put("/api/projects/reorder")).contentType(MediaType.APPLICATION_JSON)
                        .content("[" + second + "," + first + "]"))
                .andExpect(status().isNoContent());
        flush();

        mockMvc.perform(get("/api/projects")).andExpect(jsonPath("$[*].name", contains("Second", "First")));
    }

    @Test
    @DisplayName("Deleting removes the project and its lists")
    void deleteProject() throws Exception {
        long id = create(full("TaskStream", true));

        mockMvc.perform(as(highBoard, delete("/api/projects/{id}", id))).andExpect(status().isNoContent());
        flush();

        mockMvc.perform(get("/api/projects/{id}", id)).andExpect(status().isNotFound());
        mockMvc.perform(as(highBoard, delete("/api/projects/{id}", id))).andExpect(status().isNotFound());
        assertThat(entityManager.createNativeQuery("select count(*) from project_links").getSingleResult())
                .extracting(Object::toString).isEqualTo("0");
    }

    @Test
    @DisplayName("Links that aren't web addresses are refused, wherever they are")
    void unsafeLinksAreRefused() throws Exception {
        String script = "javascript:alert(1)";
        refused(with(script, List.of(), null), "Logo must be a web address");
        refused(with(null, List.of(new ProjectDto.Link(ProjectLinkType.WEBSITE, script)), null), "Links must start with");
        refused(with(null, List.of(), script), "LinkedIn address must start with");
    }

    @Test
    @DisplayName("Two projects can't share a name; saving a project under its own name is fine")
    void namesAreUnique() throws Exception {
        long id = create(full("TaskStream", true));

        mockMvc.perform(as(highBoard, post("/api/projects")).contentType(MediaType.APPLICATION_JSON).content(json(full(" taskstream ", true))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));
        mockMvc.perform(as(highBoard, put("/api/projects/{id}", id)).contentType(MediaType.APPLICATION_JSON).content(json(full("TaskStream", true))))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("A linked team member shows what is on their account, also after they change it; visitors don't get the account id")
    void linkedMemberFollowsAccount() throws Exception {
        User account = account("Old Name");
        long id = create(withTeam(new ProjectDto.TeamMember(account.getId(), "Ignored", "Lead", "https://ignored.test", "https://ignored.test/1.png"),
                new ProjectDto.TeamMember(null, "Graduate", null, null, null)));

        mockMvc.perform(get("/api/projects/{id}", id))
                .andExpect(jsonPath("$.team[*].name", contains("Old Name", "Graduate")))
                .andExpect(jsonPath("$.team[0].role", equalTo("Lead")))
                .andExpect(jsonPath("$.team[0].linkedinUrl", equalTo("https://www.linkedin.com/in/linked")))
                .andExpect(jsonPath("$.team[0].imageUrl", equalTo("https://img.test/photo.png")))
                .andExpect(jsonPath("$.team[0].userId", nullValue()))
                .andExpect(content().string(not(containsString(account.getId().toString()))))
                .andExpect(content().string(not(containsString(account.getEmail()))));
        mockMvc.perform(as(highBoard, get("/api/projects/manage")))
                .andExpect(jsonPath("$[0].team[0].userId", equalTo(account.getId().toString())))
                .andExpect(content().string(not(containsString(account.getEmail()))));

        userRepository.findById(account.getId()).orElseThrow().setName("New Name");
        flush();
        mockMvc.perform(get("/api/projects/{id}", id)).andExpect(jsonPath("$.team[0].name", equalTo("New Name")));
    }

    @Test
    @DisplayName("Deleting a linked account works and leaves the member's name on the team")
    void deletedAccountKeepsName() throws Exception {
        User account = account("Leaving Member");
        long id = create(withTeam(new ProjectDto.TeamMember(account.getId(), "Leaving Member", "Lead", null, null)));

        userRepository.deleteById(account.getId());
        flush();

        mockMvc.perform(get("/api/projects/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.team[*].name", contains("Leaving Member")))
                .andExpect(jsonPath("$.team[0].role", equalTo("Lead")))
                .andExpect(jsonPath("$.team[0].imageUrl", nullValue()));
    }

    @Test
    @DisplayName("Linking an account that doesn't exist is refused with the member's name")
    void unknownAccountIsRefused() throws Exception {
        ProjectDto project = withTeam(new ProjectDto.TeamMember(UUID.randomUUID(), "Somebody", null, null, null));
        mockMvc.perform(as(highBoard, post("/api/projects")).contentType(MediaType.APPLICATION_JSON).content(json(project)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("Somebody")));
    }

    private User account(String name) {
        return userRepository.save(User.builder().email("linked@projects.example.com").name(name).role(Role.ACM_MEMBER)
                .emailConfirmed(true).passwordHash("hashedPassword").profileImageUrl("https://img.test/photo.png")
                .linkedinUrl("https://www.linkedin.com/in/linked").build());
    }

    private ProjectDto withTeam(ProjectDto.TeamMember... team) {
        return new ProjectDto(null, "TaskStream", "Line", null, null, ProjectStatus.LIVE, true, null, null, null, null, List.of(team));
    }

    private void refused(ProjectDto project, String message) throws Exception {
        mockMvc.perform(as(highBoard, post("/api/projects")).contentType(MediaType.APPLICATION_JSON).content(json(project)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString(message)));
    }

    private ProjectDto with(String logo, List<ProjectDto.Link> links, String linkedin) {
        return new ProjectDto(null, "Name", "Line", null, logo, ProjectStatus.LIVE, true, links, null, null, null,
                List.of(new ProjectDto.TeamMember(null, "Member", "Lead", linkedin, null)));
    }

    private ProjectDto full(String name, boolean published) {
        return new ProjectDto(null, name, "Every deadline in one place", "About", "https://img.test/logo.png",
                ProjectStatus.LIVE, published,
                List.of(new ProjectDto.Link(ProjectLinkType.WEBSITE, "https://site.test"),
                        new ProjectDto.Link(ProjectLinkType.GOOGLE_PLAY, "https://play.google.com/store/apps/details?id=a"),
                        new ProjectDto.Link(ProjectLinkType.APP_STORE, "https://apps.apple.com/app/1")),
                List.of(new ProjectDto.Feature("Reminders", "On Telegram"), new ProjectDto.Feature("Tracking", null)),
                List.of("https://img.test/1.png", "https://img.test/2.png"),
                List.of("React", "Java 21"),
                List.of(new ProjectDto.TeamMember(null, "Member One", "Lead", "https://www.linkedin.com/in/one", null)));
    }

    private long create(ProjectDto project) throws Exception {
        String response = mockMvc.perform(as(highBoard, post("/api/projects"))
                        .contentType(MediaType.APPLICATION_JSON).content(json(project)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        flush();
        return objectMapper.readTree(response).get("id").asLong();
    }

    // Writes to the database and forgets the loaded objects, so the next read is a real one
    private void flush() {
        entityManager.flush();
        entityManager.clear();
    }

    private String json(ProjectDto project) throws Exception {
        return objectMapper.writeValueAsString(project);
    }

    private MockHttpServletRequestBuilder as(String token, MockHttpServletRequestBuilder request) {
        return request.header("Authorization", "Bearer " + token);
    }

    private String tokenFor(Role role) {
        String email = role.name().toLowerCase() + "@projects.example.com";
        userRepository.save(User.builder()
                .email(email)
                .name(email)
                .phoneNumber("01012345678")
                .isAlexEngStudent(false)
                .role(role)
                .emailConfirmed(true)
                .passwordHash("hashedPassword")
                .build());
        return jwtUtil.generateToken(email, role.name());
    }
}
