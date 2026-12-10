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

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id", nullable = false)
    private Job job;

    // CRITICAL FIX: Link directly to the Video Lesson
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "video_id", nullable = false)
    private VideoLesson video;

    @Column(nullable = false)
    private Integer sequenceNumber;

    @Builder.Default
    private boolean isUnlocked = false;

    @Builder.Default
    private boolean isCompleted = false;
}