package com.halesotech.NEWGEN.jobhub.repository;

import com.halesotech.NEWGEN.jobhub.entity.LearningCategory;
import com.halesotech.NEWGEN.jobhub.entity.VideoLesson;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VideoLessonRepository extends JpaRepository<VideoLesson, Long> {
    List<VideoLesson> findByCategoryOrderBySequenceNumberAsc(LearningCategory category);
}