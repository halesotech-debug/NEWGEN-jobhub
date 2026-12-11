package com.halesotech.NEWGEN.jobhub.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgressDTO {
    private Long id;
    private Integer sequenceNumber;
    private String title;
    private String description;
    private String videoUrl;
    private Double price;
    private boolean unlocked; // Clean name
    private boolean completed; // Clean name
}