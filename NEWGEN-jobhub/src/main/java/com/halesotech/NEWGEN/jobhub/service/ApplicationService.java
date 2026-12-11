package com.halesotech.NEWGEN.jobhub.service;

import com.halesotech.NEWGEN.jobhub.dto.ApplyJobRequest;
import com.halesotech.NEWGEN.jobhub.dto.ApplicationDTO;
import com.halesotech.NEWGEN.jobhub.dto.ApplicationResponse;
import com.halesotech.NEWGEN.jobhub.dto.VideoLessonDTO;
import com.halesotech.NEWGEN.jobhub.entity.*;
import com.halesotech.NEWGEN.jobhub.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final LearningCategoryRepository categoryRepository;
    private final VideoLessonRepository videoRepository;
    private final YouTubeService youtubeService;
    private final StudentVideoProgressRepository progressRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional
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

        // --- 1. EXTRACT SKILLS ---
        String jobText = job.getTitle() + ", " + job.getDescription();
        String[] skills = jobText.split(",");

        List<VideoLessonDTO> roadmap = new ArrayList<>();
        int sequence = 1;
        Set<String> uniqueSkills = new HashSet<>();

        for (String skill : skills) {
            String cleanSkill = skill.trim();
            if (cleanSkill.length() > 2 && cleanSkill.length() < 30) {
                uniqueSkills.add(cleanSkill);
            }
        }

        // --- 2. FIND OR CREATE CATEGORY ---
        final String categoryName = job.getTitle();
        LearningCategory category = categoryRepository.findAll().stream()
                .filter(c -> c.getName().equalsIgnoreCase(categoryName))
                .findFirst()
                .orElseGet(() -> categoryRepository.save(LearningCategory.builder()
                        .name(categoryName)
                        .description("Auto-generated roadmap for " + categoryName)
                        .build()));

        // --- 3. FETCH VIDEOS WITH FALLBACK ---
        for (String skill : uniqueSkills) {
            if (sequence > 5) break;

            List<Map<String, String>> ytResults = youtubeService.searchVideosForSkill(skill);

            // SAFE FALLBACK: If YouTube API fails (Quota/Network), use mock data
            if (ytResults.isEmpty()) {
                Map<String, String> mock = new HashMap<>();
                mock.put("videoId", "dQw4w9WgXcQ"); // Safe fallback video
                mock.put("title", "Learn " + skill + " (Placeholder)");
                mock.put("description", "This is a placeholder video. The YouTube API quota was exceeded.");
                ytResults.add(mock);
            }

            Map<String, String> topVideo = ytResults.get(0);

            // Save VideoLesson to Database
            VideoLesson savedVideo = videoRepository.save(VideoLesson.builder()
                    .title(topVideo.get("title"))
                    .description(topVideo.get("description"))
                    .videoUrl("https://www.youtube.com/embed/" + topVideo.get("videoId"))
                    .sequenceNumber(sequence)
                    .price(sequence == 1 ? 0.0 : 10.0)
                    .category(category)
                    .build());

            // Build DTO for immediate UI response
            roadmap.add(VideoLessonDTO.builder()
                    .id(savedVideo.getId())
                    .title(savedVideo.getTitle())
                    .description(savedVideo.getDescription())
                    .videoUrl(savedVideo.getVideoUrl())
                    .sequenceNumber(savedVideo.getSequenceNumber())
                    .price(savedVideo.getPrice())
                    .build());

            // Save StudentProgress to Database (LINKED TO VIDEO)
            StudentVideoProgress progress = StudentVideoProgress.builder()
                    .student(student)
                    .job(job)
                    .video(savedVideo) // CRITICAL LINK
                    .sequenceNumber(sequence)
                    .isUnlocked(sequence == 1)
                    .isCompleted(false)
                    .build();
            progressRepository.save(progress);

            sequence++;
        }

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

        return ApplicationResponse.builder()
                .application(appDto)
                .recommendedVideos(roadmap)
                .message("Successfully applied! Here is your personalized YouTube roadmap.")
                .build();
    }

    public List<ApplicationDTO> getMyApplications() {
        User student = getCurrentUser();
        return applicationRepository.findByStudent(student).stream()
                .map(app -> ApplicationDTO.builder()
                        .id(app.getId())
                        .jobId(app.getJob().getId()) // <--- ADD THIS
                        .jobTitle(app.getJob().getTitle())
                        .jobLocation(app.getJob().getLocation())
                        .companyName("Company")
                        .status(app.getStatus().name())
                        .appliedAt(app.getAppliedAt())
                        .coverLetter(app.getCoverLetter())
                        .resumeUrl(app.getResumeUrl())
                        .build())
                .collect(Collectors.toList());
    }
    public List<ApplicationDTO> getApplicantsForJob(Long jobId) {
        User hrUser = getCurrentUser();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getEmployer().getEmail().equals(hrUser.getEmail())) {
            throw new RuntimeException("You are not authorized to view applicants for this job.");
        }

        return applicationRepository.findByJob(job).stream()
                .map(app -> ApplicationDTO.builder()
                        .id(app.getId())
                        .jobTitle(app.getJob().getTitle())
                        .jobLocation(app.getJob().getLocation())
                        .companyName(app.getStudent().getFullName())
                        .status(app.getStatus().name())
                        .appliedAt(app.getAppliedAt())
                        .coverLetter(app.getCoverLetter())
                        .resumeUrl(app.getResumeUrl())
                        .build())
                .collect(Collectors.toList());
    }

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

        return applicationRepository.save(application);
    }
}