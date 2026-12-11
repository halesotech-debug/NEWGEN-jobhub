package com.halesotech.NEWGEN.jobhub.service;

import com.halesotech.NEWGEN.jobhub.dto.ProgressDTO;
import com.halesotech.NEWGEN.jobhub.entity.*;
import com.halesotech.NEWGEN.jobhub.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LearningService {

    private final LearningCategoryRepository categoryRepository;
    private final VideoLessonRepository videoRepository;
    private final StudentVideoProgressRepository progressRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<LearningCategory> getAllCategories() {
        return categoryRepository.findAll();
    }

    public LearningCategory createCategory(LearningCategory category) {
        return categoryRepository.save(category);
    }

    public List<VideoLesson> getVideosByCategory(Long categoryId) {
        LearningCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        return videoRepository.findByCategoryOrderBySequenceNumberAsc(category);
    }

    // Fetch the Roadmap for the Grid UI (FIXED using the linked video)
    public List<ProgressDTO> getRoadmapForJob(Long jobId) {
        User student = getCurrentUser();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        List<StudentVideoProgress> progressList = progressRepository.findByStudentAndJob(student, job);
        List<ProgressDTO> roadmap = new ArrayList<>();

        for (StudentVideoProgress progress : progressList) {
            VideoLesson video = progress.getVideo();

            // CRITICAL FIX: Always unlock Step 1
            boolean isUnlocked = progress.isUnlocked() || progress.getSequenceNumber() == 1;

            roadmap.add(ProgressDTO.builder()
                    .id(progress.getId())
                    .sequenceNumber(progress.getSequenceNumber())
                    .title(video != null ? video.getTitle() : "Step " + progress.getSequenceNumber())
                    .description(video != null ? video.getDescription() : "Auto-generated video.")
                    .videoUrl(video != null ? video.getVideoUrl() : "https://www.youtube.com/embed/dQw4w9WgXcQ")
                    .price(video != null ? video.getPrice() : (progress.getSequenceNumber() == 1 ? 0.0 : 10.0))
                    .unlocked(progress.isUnlocked() || progress.getSequenceNumber() == 1)
                    .completed(progress.isCompleted())
                    .build());
        }

        return roadmap;
    }

    @Transactional
    public void completeStep(Long jobId, Integer sequenceNumber) {
        User student = getCurrentUser();
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        StudentVideoProgress currentStep = progressRepository.findByStudentAndJobAndSequenceNumber(student, job, sequenceNumber)
                .orElseThrow(() -> new RuntimeException("Step not found"));

        currentStep.setCompleted(true);
        progressRepository.save(currentStep);

        // Unlock the next step
        progressRepository.findByStudentAndJobAndSequenceNumber(student, job, sequenceNumber + 1)
                .ifPresent(nextStep -> {
                    nextStep.setUnlocked(true);
                    progressRepository.save(nextStep);
                });
    }
}