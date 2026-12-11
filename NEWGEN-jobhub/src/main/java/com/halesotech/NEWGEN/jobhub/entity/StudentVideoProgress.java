package com.halesotech.NEWGEN.jobhub.entity;

import jakarta.persistence.*;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "student_video_progress")
public class StudentVideoProgress {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne
    @JoinColumn(name = "job_id", nullable = false)
    private Job job;

    @ManyToOne
    @JoinColumn(name = "video_id", nullable = false)
    private VideoLesson video;

    private Integer sequenceNumber;

    @Builder.Default
    private boolean isUnlocked = false;

    @Builder.Default
    private boolean isCompleted = false;
}