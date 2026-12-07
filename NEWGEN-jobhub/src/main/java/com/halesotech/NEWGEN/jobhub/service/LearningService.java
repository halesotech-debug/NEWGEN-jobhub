package com.halesotech.NEWGEN.jobhub.service;

import com.halesotech.NEWGEN.jobhub.entity.LearningCategory;
import com.halesotech.NEWGEN.jobhub.entity.VideoLesson;
import com.halesotech.NEWGEN.jobhub.repository.LearningCategoryRepository;
import com.halesotech.NEWGEN.jobhub.repository.VideoLessonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LearningService {

    private final LearningCategoryRepository categoryRepository;
    private final VideoLessonRepository videoRepository;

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
}