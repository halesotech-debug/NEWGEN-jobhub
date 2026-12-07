package com.halesotech.NEWGEN.jobhub.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobDTO {
    private Long id;
    private String title;
    private String description;
    private String location;
    private String jobType;
    private String salary;
    private String experienceRequired;
    private boolean isActive;
    private boolean isApproved;
    private LocalDateTime createdAt;
    private String employerEmail;
}