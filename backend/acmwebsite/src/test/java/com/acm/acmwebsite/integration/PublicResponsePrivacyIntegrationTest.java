package com.acm.acmwebsite.integration;

import com.acm.acmwebsite.User_Authentication.entity.User;
import com.acm.acmwebsite.User_Authentication.enums.Role;
import com.acm.acmwebsite.User_Authentication.repository.UserRepository;
import com.acm.acmwebsite.User_Authentication.service.EmailExitanceService;
import com.acm.acmwebsite.core.constants.CacheNames;
import com.acm.acmwebsite.core.service.EmailService;
import com.acm.acmwebsite.feature.entity.Club;
import com.acm.acmwebsite.feature.entity.Event;
import com.acm.acmwebsite.feature.entity.HighBoard;
import com.acm.acmwebsite.feature.entity.Program;
import com.acm.acmwebsite.feature.repository.ClubRepository;
import com.acm.acmwebsite.feature.repository.EventRepository;
import com.acm.acmwebsite.feature.repository.HighBoardRepository;
import com.acm.acmwebsite.feature.repository.ProgramRepository;
import com.acm.acmwebsite.feature.service.GoogleSheetsService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cache.CacheManager;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@DisplayName("Public responses never carry private data")
class PublicResponsePrivacyIntegrationTest {

    private static final String SHEET = "https://docs.google.com/spreadsheets/d/private-sheet";

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private CacheManager cacheManager;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private HighBoardRepository highBoardRepository;
    @Autowired
    private EventRepository eventRepository;
    @Autowired
    private ClubRepository clubRepository;
    @Autowired
    private ProgramRepository programRepository;

    @MockitoBean
    private EmailService emailService;
    @MockitoBean
    private EmailExitanceService emailExitanceService;
    @MockitoBean
    private GoogleSheetsService googleSheetsService;

    // The caches outlive each test's rolled back data
    @BeforeEach
    @AfterEach
    void clearCaches() {
        for (String name : new String[]{CacheNames.HIGH_BOARD, CacheNames.EVENTS, CacheNames.CLUBS, CacheNames.PROGRAMS}) {
            cacheManager.getCache(name).clear();
        }
    }

    @Test
    @DisplayName("GET /api/highboard shows name, photo and LinkedIn but no account details")
    void highBoardHidesAccountDetails() throws Exception {
        User user = userRepository.save(User.builder()
                .email("private.chair@example.com")
                .name("The Chair")
                .phoneNumber("01098765432")
                .passwordHash("hash")
                .role(Role.ACM_HIGH_BOARD)
                .linkedinUrl("https://linkedin.com/in/chair")
                .build());
        highBoardRepository.save(new HighBoard(null, "Chair", 1, user));

        mockMvc.perform(get("/api/highboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].userName").value("The Chair"))
                .andExpect(jsonPath("$[0].user.name").value("The Chair"))
                .andExpect(jsonPath("$[0].linkedinUrl").value("https://linkedin.com/in/chair"))
                .andExpect(content().string(not(containsString("private.chair@example.com"))))
                .andExpect(content().string(not(containsString("01098765432"))))
                .andExpect(content().string(not(containsString("resetPassword"))))
                .andExpect(content().string(not(containsString("forgotPassword"))));
    }

    @Test
    @DisplayName("GET one event, club or program does not reveal the registrations sheet")
    void sheetLinksStayPrivate() throws Exception {
        Event event = new Event();
        event.setName("Private sheet event");
        event.setGoogleSheetUrl(SHEET);
        event.setSheetLastUpdatedAt(LocalDateTime.now());
        assertNoSheet("/api/events/" + eventRepository.save(event).getId());

        Club club = new Club();
        club.setName("Private sheet club");
        club.setGoogleSheetUrl(SHEET);
        assertNoSheet("/api/clubs/" + clubRepository.save(club).getId());

        Program program = new Program();
        program.setName("Private sheet program");
        program.setGoogleSheetUrl(SHEET);
        assertNoSheet("/api/program/" + programRepository.save(program).getId());
        assertNoSheet("/api/program");
    }

    private void assertNoSheet(String path) throws Exception {
        mockMvc.perform(get(path))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Private sheet")))
                .andExpect(content().string(not(containsString("docs.google.com"))))
                .andExpect(content().string(not(containsString("heetLastUpdatedAt"))));
    }
}
