package com.acm.acmwebsite.feature.controller;

import com.acm.acmwebsite.feature.dto.HighBoardDto;
import com.acm.acmwebsite.feature.entity.HighBoard;
import com.acm.acmwebsite.feature.service.HighBoardService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/highboard")
public class HighBoardController {

  private final HighBoardService highBoardService;

  public HighBoardController(HighBoardService highBoardService) {
    this.highBoardService = highBoardService;
  }

  @GetMapping
  public List<HighBoardDto> getHighBoard() {
    return highBoardService.getHighBoard().stream().map(HighBoardDto::from).toList();
  }

  @PostMapping("/members")
  @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ACM_HIGH_BOARD', 'ACM_COMMITTEE_BOARD', 'ACM_CLUB_BOARD')")
  public ResponseEntity<?> addHighBoardMember(@RequestBody HighBoard highBoard) {
    try {
      HighBoard created = highBoardService.addHighBoardMember(highBoard);
      return ResponseEntity.ok(HighBoardDto.from(created));
    } catch (Exception e) {
      return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
    }
  }

  @PutMapping("/members/{id}")
  @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ACM_HIGH_BOARD', 'ACM_COMMITTEE_BOARD', 'ACM_CLUB_BOARD')")
  public ResponseEntity<?> updateHighBoardMember(@PathVariable Long id, @RequestBody HighBoard highBoard) {
    try {
      HighBoard updated = highBoardService.updateHighBoardMember(id, highBoard);
      return ResponseEntity.ok(HighBoardDto.from(updated));
    } catch (EntityNotFoundException e) {
      return ResponseEntity.notFound().build();
    } catch (Exception e) {
      return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
    }
  }

  @DeleteMapping("/members/{id}")
  @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ACM_HIGH_BOARD', 'ACM_COMMITTEE_BOARD', 'ACM_CLUB_BOARD')")
  public ResponseEntity<?> deleteHighBoardMember(@PathVariable Long id) {
    try {
      highBoardService.deleteHighBoardMember(id);
      return ResponseEntity.ok().build();
    } catch (EntityNotFoundException e) {
      return ResponseEntity.notFound().build();
    } catch (Exception e) {
      return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
    }
  }
}
