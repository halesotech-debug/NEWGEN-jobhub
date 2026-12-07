package com.halesotech.NEWGEN.jobhub.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendStatusUpdateEmail(String toEmail, String studentName, String jobTitle, String status) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("Update on your application for " + jobTitle);
        message.setFrom("hpriya1428@gmail.com"); // Must match the username in properties

        String body = "Dear " + studentName + ",\n\n";
        body += "We have reviewed your application for the position of " + jobTitle + ".\n\n";

        if (status.equals("SHORTLISTED")) {
            body += "We are pleased to inform you that you have been SHORTLISTED for the next round.\nOur HR team will contact you shortly with the interview details.";
        } else if (status.equals("REJECTED")) {
            body += "Unfortunately, we have decided to move forward with other candidates at this time.\nWe wish you the best in your job search.";
        } else {
            body += "Your application status has been updated to: " + status;
        }

        body += "\n\nBest regards,\nThe JobHub Team";

        message.setText(body);
        mailSender.send(message);
    }
}