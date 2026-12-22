package com.acm.acmwebsite.feature.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;
    @Column(nullable = false)
    private String name;
    @Column(columnDefinition = "TEXT")
    private String description;
    private LocalDateTime eventTime;
    private LocalDateTime endTime;
    private String Location;
    private String imageUrl;
    // The registrations sheet is for admins only, who read it from the registrations analysis endpoint
    @JsonIgnore
    @Column(name = "google_sheet_url")
    private String googleSheetUrl;
    @JsonIgnore
    @Column(name = "sheet_last_updated_at")
    private LocalDateTime sheetLastUpdatedAt;

    @Column(name = "registration_open", nullable = false)
    private boolean registrationOpen = false;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "event_attached_images", joinColumns = @JoinColumn(name = "event_id"))
    @Column(name = "image_url")
    private List<String> attachedImages = new ArrayList<>();

    // When the subscriber announcement last went out; null = never announced (guards against accidental resends)
    @Column(name = "announcement_sent_at")
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private LocalDateTime announcementSentAt;

    // Request-only flag: when false, creating the event skips the subscriber announcement
    @Transient
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private Boolean sendAnnouncement;

    public Event() {
    }

    public Event(long id, String name, String description, LocalDateTime eventTime, String location, String imageUrl) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.eventTime = eventTime;
        Location = location;
        this.imageUrl = imageUrl;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getEventTime() {
        return eventTime;
    }

    public void setEventTime(LocalDateTime eventTime) {
    this.eventTime = eventTime;
    }

    public LocalDateTime getEndTime() {
    return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public String getLocation() {
        return Location;
    }

    public void setLocation(String location) {
        Location = location;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getGoogleSheetUrl() {
        return googleSheetUrl;
    }

    public void setGoogleSheetUrl(String googleSheetUrl) {
        this.googleSheetUrl = googleSheetUrl;
    }

    public LocalDateTime getSheetLastUpdatedAt() {
        return sheetLastUpdatedAt;
    }

    public void setSheetLastUpdatedAt(LocalDateTime sheetLastUpdatedAt) {
        this.sheetLastUpdatedAt = sheetLastUpdatedAt;
    }

    public List<String> getAttachedImages() {
        return attachedImages;
    }

    public void setAttachedImages(List<String> attachedImages) {
        this.attachedImages = attachedImages;
    }

    public boolean isRegistrationOpen() {
        return registrationOpen;
    }

    public boolean getRegistrationOpen() {
        return registrationOpen;
    }

    public void setRegistrationOpen(boolean registrationOpen) {
        this.registrationOpen = registrationOpen;
    }

    public Boolean getSendAnnouncement() {
        return sendAnnouncement;
    }

    public void setSendAnnouncement(Boolean sendAnnouncement) {
        this.sendAnnouncement = sendAnnouncement;
    }

    public LocalDateTime getAnnouncementSentAt() {
        return announcementSentAt;
    }

    public void setAnnouncementSentAt(LocalDateTime announcementSentAt) {
        this.announcementSentAt = announcementSentAt;
    }
}
