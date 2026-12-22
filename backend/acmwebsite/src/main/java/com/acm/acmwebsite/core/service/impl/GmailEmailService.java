package com.acm.acmwebsite.core.service.impl;

import com.acm.acmwebsite.core.service.EmailService;
import com.acm.acmwebsite.feature.service.SystemSettingsService;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import com.acm.acmwebsite.feature.entity.Event;


import java.time.format.DateTimeFormatter;
import java.util.List;
import jakarta.mail.internet.MimeBodyPart;
import jakarta.mail.internet.MimeMultipart;

@Service
@RequiredArgsConstructor
@Slf4j
public class GmailEmailService implements EmailService {

    private final JavaMailSender javaMailSender;
    private final TemplateEngine templateEngine;
    private final SystemSettingsService systemSettingsService;

    // Inject your email from properties to use as the "From" address
    @Value("${spring.mail.username}")
    private String senderEmail;

    @Value("${frontend.url}")
    private String frontendUrl;

    @Override
    @Async // Optimization: Send email in background so the user doesn't wait
    public void sendPasswordResetEmail(String to, String rawToken, String userName) {
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("ACM Website - Password Reset Request");

            String link = frontendUrl + "/reset-password?token=" + rawToken;

            Context context = new Context();
            context.setVariable("emailTitle", "Password Reset Request — ACM Alexandria");
            context.setVariable("preheaderText", "Reset your password for your Alexandria University ACM Student Chapter account.");
            context.setVariable("buttonUrl", link);
            context.setVariable("userName", userName);

            String htmlContent = templateEngine.process("mail/password-reset", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("Email sent successfully to {}", to);

        } catch (Exception e) {
            log.error("Failed to send email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendEmailConfirmationEmail(String to, String confirmationToken, String userName) {
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("ACM Website - Confirm Your Email Address");

            String link = frontendUrl + "/email-confirmation/" + confirmationToken;

            Context context = new Context();
            context.setVariable("emailTitle", "Confirm Your Email Address — ACM Alexandria");
            context.setVariable("preheaderText", "Please confirm your email to activate your account.");
            context.setVariable("buttonUrl", link);
            context.setVariable("userName", userName);

            String htmlContent = templateEngine.process("mail/email-confirmation", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("Email sent successfully to {}", to);

        } catch (Exception e) {
            log.error("Failed to send email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendRegistrationConfirmationEmail(String to, String itemName, String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("ACM Website - Registration Confirmation: " + itemName);

            Context context = new Context();
            context.setVariable("emailTitle", "Registration Confirmed — ACM Alexandria");
            context.setVariable("preheaderText", "You have successfully registered for " + itemName);
            context.setVariable("userName", userName);
            context.setVariable("itemName", itemName);

            String htmlContent = templateEngine.process("mail/registration-confirmation", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("Registration confirmation email sent successfully to {} for item {}", to, itemName);

        } catch (Exception e) {
            log.error("Failed to send registration confirmation email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendEventRegistrationConfirmationEmail(String to, Event event , String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("ACM Website - Registration Confirmation: " + event.getName());

            Context context = new Context();
            context.setVariable("emailTitle", "Registration Confirmed — ACM Alexandria");
            context.setVariable("preheaderText", "You have successfully registered  for " + event.getName());
            context.setVariable("userName", userName);
            context.setVariable("itemName", event.getName());

            String htmlContent = templateEngine.process("mail/registration-confirmation", context);
            helper.setText(htmlContent, true);

            String icsContent = "BEGIN:VCALENDAR\r\n"
                    + "VERSION:2.0\r\n"
                    + "METHOD:REQUEST\r\n"
                    + "PRODID:-//ACM Alexandria//Event//EN\r\n"
                    + "BEGIN:VEVENT\r\n"
                    + "UID:" + event.getId() + "@acmalexandria\r\n"
                    + "DTSTAMP:" + java.time.LocalDateTime.now()
                        .format(DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss")) + "\r\n"
                    + "ORGANIZER;CN=ACM Alexandria:mailto:" + senderEmail + "\r\n"
                    + "ATTENDEE;CN=" + userName + ";RSVP=TRUE:mailto:" + to + "\r\n"
                    + "SUMMARY:" + event.getName() + "\r\n"
                    + "DESCRIPTION:" + event.getDescription() + "\r\n"
                    + "LOCATION:" + event.getLocation() + "\r\n"
                    + "DTSTART:" + event.getEventTime()
                        .format(DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss")) + "\r\n"
                    + "DTEND:" + (event.getEndTime() != null
                        ? event.getEndTime()
                        : event.getEventTime().plusHours(1))
                        .format(DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss")) + "\r\n"
                    + "END:VEVENT\r\n"
                    + "END:VCALENDAR\r\n";

            MimeMultipart multipart = new MimeMultipart("alternative");

            MimeBodyPart htmlPart = new MimeBodyPart();
            htmlPart.setContent(htmlContent, "text/html; charset=UTF-8");
            multipart.addBodyPart(htmlPart);

            MimeBodyPart calendarPart = new MimeBodyPart();
            calendarPart.setContent(
                icsContent,
                "text/calendar; method=REQUEST; charset=UTF-8"
            );
            calendarPart.setHeader(
                "Content-Class",
                "urn:content-classes:calendarmessage"
            );
           calendarPart.setDisposition("inline");

            multipart.addBodyPart(calendarPart);

            message.setContent(multipart);

            javaMailSender.send(message);
            log.info("Registration confirmation email sent successfully to {} for item {}", to, event.getName());

        } catch (Exception e) {
            log.error("Failed to send registration confirmation email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendWelcomeEmail(String to, String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("Welcome to the Alexandria University ACM Student Chapter! 🎉");

            String link = frontendUrl;

            Context context = new Context();
            context.setVariable("emailTitle", "Welcome to ACM Alexandria — Account Activated");
            context.setVariable("preheaderText", "Welcome to the Alexandria University ACM Student Chapter community!");
            context.setVariable("userName", userName);
            context.setVariable("websiteUrl", link);

            String htmlContent = templateEngine.process("mail/welcome-email", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("Welcome email sent successfully to {}", to);

        } catch (Exception e) {
            log.error("Failed to send welcome email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendSubscriptionConfirmationEmail(String to, String subject, String body, String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject(subject != null ? subject : "Subscription Confirmation — ACM Alexandria");

            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("emailTitle", subject != null ? subject : "Subscription Confirmation — ACM Alexandria");
            context.setVariable("preheaderText", "Your subscription to our mailing list has been confirmed.");
            context.setVariable("messageText", body);

            String htmlContent = templateEngine.process("mail/subscription-confirmation", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("Subscription confirmation email sent successfully to {}", to);

        } catch (Exception e) {
            log.error("Failed to send subscription confirmation email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendNewEventAnnouncementEmail(String to, String eventName, String eventTime, String eventLocation, String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("New ACM Alexandria Event: " + eventName);

            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("emailTitle", "New ACM Alexandria Event: " + eventName);
            context.setVariable("preheaderText", "A new event has been scheduled. Check out the details!");
            context.setVariable("eventName", eventName);
            context.setVariable("eventTime", eventTime != null ? eventTime : "To be announced");
            context.setVariable("eventLocation", eventLocation != null ? eventLocation : "To be announced");
            context.setVariable("buttonUrl", frontendUrl + "/events");

            String htmlContent = templateEngine.process("mail/new-event", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("New event announcement email sent successfully to {}", to);

        } catch (Exception e) {
            log.error("Failed to send new event announcement email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendNewClubAnnouncementEmail(String to, String clubName, String description, String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("New ACM Alexandria Club: " + clubName);

            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("emailTitle", "New ACM Alexandria Club: " + clubName);
            context.setVariable("preheaderText", "We are thrilled to announce the launch of a new ACM Alexandria student club!");
            context.setVariable("clubName", clubName);
            context.setVariable("description", description != null ? description : "No description available");
            context.setVariable("buttonUrl", frontendUrl + "/clubs");

            String htmlContent = templateEngine.process("mail/new-club", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("New club announcement email sent successfully to {}", to);

        } catch (Exception e) {
            log.error("Failed to send new club announcement email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendNewProgramAnnouncementEmail(String to, String programName, String description, String startDate, String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("New ACM Alexandria Program: " + programName);

            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("emailTitle", "New ACM Alexandria Program: " + programName);
            context.setVariable("preheaderText", "We are excited to launch a new ACM Alexandria program!");
            context.setVariable("programName", programName);
            context.setVariable("description", description != null ? description : "No description available");
            context.setVariable("startDate", startDate != null ? startDate : "To be announced");
            context.setVariable("buttonUrl", frontendUrl + "/programs");

            String htmlContent = templateEngine.process("mail/new-program", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("New program announcement email sent successfully to {}", to);

        } catch (Exception e) {
            log.error("Failed to send new program announcement email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendCommitteeCallEmail(String to, String subject, String body, String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject(subject != null ? subject : "Committee Announcement");

            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("emailTitle", subject != null ? subject : "Committee Announcement");
            context.setVariable("preheaderText", "We have a new committee call for you!");
            context.setVariable("title", subject != null ? subject : "Committee Call Active");
            context.setVariable("messageText", body);
            context.setVariable("buttonUrl", frontendUrl + "/committees");

            String htmlContent = templateEngine.process("mail/committee-call", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("Committee call email sent successfully to {}", to);

        } catch (Exception e) {
            log.error("Failed to send committee call email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendCommitteeRegistrationConfirmationEmail(String to, String committeeName, String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("ACM Website - Committee Application Received: " + committeeName);

            Context context = new Context();
            context.setVariable("emailTitle", "Committee Application Received — ACM Alexandria");
            context.setVariable("preheaderText", "We have received your application for the " + committeeName + " Committee.");
            context.setVariable("userName", userName);
            context.setVariable("committeeName", committeeName);

            String htmlContent = templateEngine.process("mail/committee-registration-confirmation", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("Committee registration confirmation email sent successfully to {} for committee {}", to, committeeName);

        } catch (Exception e) {
            log.error("Failed to send committee registration confirmation email to {}", to, e);
        }
    }

    @Override
    @Async
    public void sendGenericFormSubmissionConfirmationEmail(String to, String formName, String userName) {
        if (emailsLocked(to)) return;
        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(to);
            helper.setSubject("ACM Website - Form Submission Received: " + formName);

            Context context = new Context();
            context.setVariable("emailTitle", "Form Submission Received — ACM Alexandria");
            context.setVariable("preheaderText", "We have received your submission for the form: " + formName);
            context.setVariable("userName", userName);
            context.setVariable("formName", formName);

            String htmlContent = templateEngine.process("mail/generic-form-submission", context);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
            log.info("Generic form submission confirmation email sent successfully to {} for form {}", to, formName);

        } catch (Exception e) {
            log.error("Failed to send generic form submission confirmation email to {}", to, e);
        }
    }

    // Master email lock: every email except password resets is skipped while the super admin has emails locked
    private boolean emailsLocked(String to) {
        if (systemSettingsService.isEmailsEnabled()) {
            return false;
        }
        log.info("Emails are locked; skipped email to {}", to);
        return true;
    }
}
