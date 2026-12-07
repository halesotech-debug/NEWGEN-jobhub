package com.halesotech.NEWGEN.jobhub.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class ApplicationDTO {
    private Long id;
    private String jobTitle;
    private String companyName;
    private String jobLocation;
    private String status;
    private LocalDateTime appliedAt;
    private String coverLetter;
    private String resumeUrl;
}