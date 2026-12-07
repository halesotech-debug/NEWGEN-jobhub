package com.halesotech.NEWGEN.jobhub.dto;

import com.halesotech.NEWGEN.jobhub.entity.JobApplication;
import com.halesotech.NEWGEN.jobhub.entity.VideoLesson;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder

public class ApplicationResponse {
    private ApplicationDTO application; // Use DTO
    private List<VideoLessonDTO> recommendedVideos; // Use a DTO for videos too
    private String message;
}