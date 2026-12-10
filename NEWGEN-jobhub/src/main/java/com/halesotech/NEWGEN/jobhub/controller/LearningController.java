package com.halesotech.NEWGEN.jobhub.controller;

import com.halesotech.NEWGEN.jobhub.entity.LearningCategory;
import com.halesotech.NEWGEN.jobhub.entity.VideoLesson;
import com.halesotech.NEWGEN.jobhub.service.LearningService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/learning")
@RequiredArgsConstructor
public class LearningController {

    private final LearningService learningService;
    private final com.halesotech.NEWGEN.jobhub.repository.VideoLessonRepository videoRepository;
    private final com.halesotech.NEWGEN.jobhub.repository.LearningCategoryRepository categoryRepository;

    @GetMapping("/categories")
    public ResponseEntity<List<LearningCategory>> getCategories() {
        return ResponseEntity.ok(learningService.getAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<LearningCategory> createCategory(@RequestBody LearningCategory category) {
        return ResponseEntity.ok(learningService.createCategory(category));
    }

    @GetMapping("/categories/{categoryId}/videos")
    public ResponseEntity<List<VideoLesson>> getVideos(@PathVariable Long categoryId) {
        return ResponseEntity.ok(learningService.getVideosByCategory(categoryId));
    }

    @PostMapping("/categories/{categoryId}/videos")
    public ResponseEntity<VideoLesson> createVideo(@PathVariable Long categoryId, @RequestBody VideoLesson video) {
        LearningCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        video.setCategory(category);
        return ResponseEntity.ok(videoRepository.save(video));
    }

    @GetMapping("/roadmap/{jobId}")
    public ResponseEntity<List<com.halesotech.NEWGEN.jobhub.dto.ProgressDTO>> getRoadmap(@PathVariable Long jobId) {
        return ResponseEntity.ok(learningService.getRoadmapForJob(jobId));
    }

    @PutMapping("/roadmap/{jobId}/complete/{sequenceNumber}")
    public ResponseEntity<String> completeStep(@PathVariable Long jobId, @PathVariable Integer sequenceNumber) {
        learningService.completeStep(jobId, sequenceNumber);
        return ResponseEntity.ok("Step completed and next step unlocked.");
    }
}