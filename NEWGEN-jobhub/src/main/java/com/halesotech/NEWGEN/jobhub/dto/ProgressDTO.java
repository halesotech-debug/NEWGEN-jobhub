package com.halesotech.NEWGEN.jobhub.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ProgressDTO {
    private Long id;
    private Integer sequenceNumber;
    private String title;
    private String description;
    private String videoUrl;
    private Double price;
    private boolean isUnlocked;
    private boolean isCompleted;
}