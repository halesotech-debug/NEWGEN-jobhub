package com.halesotech.NEWGEN.jobhub.service;

import com.halesotech.NEWGEN.jobhub.entity.Job;
import com.halesotech.NEWGEN.jobhub.entity.LearningCategory;
import com.halesotech.NEWGEN.jobhub.entity.VideoLesson;
import com.halesotech.NEWGEN.jobhub.repository.LearningCategoryRepository;
import com.halesotech.NEWGEN.jobhub.repository.VideoLessonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SyllabusAutomationService {

    private final LearningCategoryRepository categoryRepository;
    private final VideoLessonRepository videoRepository;

    public void generateRoadmapForJob(Job job) {
        String skillsText = (job.getTitle() + " " + job.getDescription()).toLowerCase();

        List<LearningCategory> allCategories = categoryRepository.findAll();

        for (LearningCategory category : allCategories) {
            // If the job mentions the category (e.g., "Java")
            if (skillsText.contains(category.getName().toLowerCase())) {

                // Delete existing videos for this category to avoid duplicates
                List<VideoLesson> existingVideos = videoRepository.findByCategoryOrderBySequenceNumberAsc(category);
                videoRepository.deleteAll(existingVideos);

                // Generate fresh 5 videos
                createAutoVideosForCategory(category);
            }
        }
    }

    private void createAutoVideosForCategory(LearningCategory category) {
        String[][] modules = {
                {"Introduction to " + category.getName(), "Free"},
                {"Core Concepts", "Paid"},
                {"Advanced Topics", "Paid"},
                {"Practical Project", "Paid"},
                {"Interview Preparation", "Paid"}
        };

        for (int i = 0; i < modules.length; i++) {
            VideoLesson video = VideoLesson.builder()
                    .title(modules[i][0])
                    .description("Auto-generated module for " + category.getName())
                    .sequenceNumber(i + 1)
                    .price(modules[i][1].equals("Free") ? 0.0 : 5.0)
                    .videoUrl("https://secure-video-link.com/" + category.getId() + "/" + (i+1))
                    .category(category)
                    .build();

            videoRepository.save(video);
        }
    }
}