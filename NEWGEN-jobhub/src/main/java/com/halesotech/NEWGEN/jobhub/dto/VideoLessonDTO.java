package com.halesotech.NEWGEN.jobhub.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class VideoLessonDTO {
    private Long id;
    private String title;
    private String description;
    private String videoUrl;
    private Integer sequenceNumber;
    private Double price;
}