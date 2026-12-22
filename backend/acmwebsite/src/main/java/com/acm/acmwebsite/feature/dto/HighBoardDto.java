package com.acm.acmwebsite.feature.dto;

import com.acm.acmwebsite.User_Authentication.entity.User;
import com.acm.acmwebsite.feature.entity.HighBoard;

import java.util.UUID;

/**
 * A high board member as visitors see them. The endpoint is public, so this must never carry
 * account details such as email, phone number or password reset data.
 */
public record HighBoardDto(Long id, String role, Integer order, UUID userId, String userName, String profileImageUrl,
                           String linkedinUrl, PublicUser user) {

  /** Same person in nested form, which the admin form edits and sends back. */
  public record PublicUser(UUID id, String name, String profileImageUrl, String linkedinUrl) {
  }

  public static HighBoardDto from(HighBoard member) {
    User user = member.getUser();
    if (user == null) {
      return new HighBoardDto(member.getId(), member.getRole(), member.getOrder(), null, null, null, null, null);
    }
    return new HighBoardDto(member.getId(), member.getRole(), member.getOrder(), user.getId(), user.getName(),
        user.getProfileImageUrl(), user.getLinkedinUrl(),
        new PublicUser(user.getId(), user.getName(), user.getProfileImageUrl(), user.getLinkedinUrl()));
  }
}
