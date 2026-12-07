package com.halesotech.NEWGEN.jobhub.service;

import com.halesotech.NEWGEN.jobhub.dto.ApplicationDTO;
import com.halesotech.NEWGEN.jobhub.dto.ApplyJobRequest;
import com.halesotech.NEWGEN.jobhub.dto.ApplicationResponse;
import com.halesotech.NEWGEN.jobhub.dto.VideoLessonDTO;
import com.halesotech.NEWGEN.jobhub.entity.Job;
import com.halesotech.NEWGEN.jobhub.entity.JobApplication;
import com.halesotech.NEWGEN.jobhub.entity.User;
import com.halesotech.NEWGEN.jobhub.entity.VideoLesson;
import com.halesotech.NEWGEN.jobhub.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;



import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final LearningCategoryRepository categoryRepository;
    private final VideoLessonRepository videoRepository;
    // Add this to the top of the class:
    private final EmailService emailService;


    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // --- Student Methods ---

    public ApplicationResponse applyForJob(Long jobId, ApplyJobRequest request) {
        User student = getCurrentUser();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Job not found"));

        if (applicationRepository.findByJobAndStudent(job, student).isPresent()) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, "You have already applied for this job!");
        }

        JobApplication application = JobApplication.builder()
                .job(job)
                .student(student)
                .coverLetter(request.getCoverLetter())
                .resumeUrl(student.getStudentProfile() != null ? student.getStudentProfile().getResumeUrl() : null)
                .build();

        JobApplication savedApp = applicationRepository.save(application);

        // Find matching learning videos
        String jobTitle = job.getTitle().toLowerCase();
        List<VideoLesson> recommendedVideos = Collections.emptyList();

        var categories = categoryRepository.findAll();
        for (var category : categories) {
            if (jobTitle.contains(category.getName().toLowerCase())) {
                recommendedVideos = videoRepository.findByCategoryOrderBySequenceNumberAsc(category);
                break;
            }
        }

        // Map to DTOs
        ApplicationDTO appDto = ApplicationDTO.builder()
                .id(savedApp.getId())
                .jobTitle(job.getTitle())
                .jobLocation(job.getLocation())
                .companyName("Company")
                .status(savedApp.getStatus().name())
                .appliedAt(savedApp.getAppliedAt())
                .coverLetter(savedApp.getCoverLetter())
                .resumeUrl(savedApp.getResumeUrl())
                .build();

        List<VideoLessonDTO> videoDtos = recommendedVideos.stream()
                .map(v -> VideoLessonDTO.builder()
                        .id(v.getId())
                        .title(v.getTitle())
                        .description(v.getDescription())
                        .videoUrl(v.getVideoUrl())
                        .sequenceNumber(v.getSequenceNumber())
                        .price(v.getPrice())
                        .build())
                .toList();

        return ApplicationResponse.builder()
                .application(appDto)
                .recommendedVideos(videoDtos)
                .message("Successfully applied! Here is your recommended roadmap to prepare for this role.")
                .build();
    }
    // THIS WAS MISSING! We added it back here:
    public List<com.halesotech.NEWGEN.jobhub.dto.ApplicationDTO> getMyApplications() {
        User student = getCurrentUser();
        return applicationRepository.findByStudent(student).stream()
                .map(app -> com.halesotech.NEWGEN.jobhub.dto.ApplicationDTO.builder()
                        .id(app.getId())
                        .jobTitle(app.getJob().getTitle())
                        .jobLocation(app.getJob().getLocation())
                        .companyName("Company") // We can extract the real company name later if needed
                        .status(app.getStatus().name())
                        .appliedAt(app.getAppliedAt())
                        .coverLetter(app.getCoverLetter())
                        .resumeUrl(app.getResumeUrl())
                        .build())
                .collect(java.util.stream.Collectors.toList());
    }

    // --- HR Methods ---

    public List<com.halesotech.NEWGEN.jobhub.dto.ApplicationDTO> getApplicantsForJob(Long jobId) {
        User hrUser = getCurrentUser();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getEmployer().getEmail().equals(hrUser.getEmail())) {
            throw new RuntimeException("You are not authorized to view applicants for this job.");
        }

        return applicationRepository.findByJob(job).stream()
                .map(app -> com.halesotech.NEWGEN.jobhub.dto.ApplicationDTO.builder()
                        .id(app.getId())
                        .jobTitle(app.getJob().getTitle())
                        .jobLocation(app.getJob().getLocation())
                        .companyName(app.getStudent().getFullName()) // For HR view, we want student name
                        .status(app.getStatus().name())
                        .appliedAt(app.getAppliedAt())
                        .coverLetter(app.getCoverLetter())
                        .resumeUrl(app.getResumeUrl())
                        .build())
                .collect(java.util.stream.Collectors.toList());
    }
    // Add this to the top of the class:


    // Update this method:
    public JobApplication updateApplicationStatus(Long applicationId, String status) {
        User hrUser = getCurrentUser();
        JobApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        if (!application.getJob().getEmployer().getEmail().equals(hrUser.getEmail())) {
            throw new RuntimeException("You are not authorized to update this application.");
        }

        try {
            application.setStatus(JobApplication.ApplicationStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status. Must be APPLIED, SHORTLISTED, or REJECTED.");
        }

        JobApplication updatedApp = applicationRepository.save(application);

        // Send the email to the student!
        emailService.sendStatusUpdateEmail(
                application.getStudent().getEmail(),
                application.getStudent().getFullName(),
                application.getJob().getTitle(),
                status.toUpperCase()
        );

        return updatedApp;
    }
}