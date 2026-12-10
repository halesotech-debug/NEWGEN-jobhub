package com.halesotech.NEWGEN.jobhub.controller;

import com.halesotech.NEWGEN.jobhub.dto.JobDTO;
import com.halesotech.NEWGEN.jobhub.entity.User;
import com.halesotech.NEWGEN.jobhub.service.JobService;
import com.halesotech.NEWGEN.jobhub.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ADMIN')")
public class AdminController {

    private final UserService userService;
    private final JobService jobService;

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PutMapping("/users/toggle-status")
    public ResponseEntity<String> toggleUserStatus(@RequestParam Long userId) {
        return ResponseEntity.ok(userService.toggleUserStatus(userId));
    }

    @GetMapping("/all-jobs")
    public ResponseEntity<List<JobDTO>> getAllJobsForAdmin() {
        return ResponseEntity.ok(jobService.getAllJobsForAdmin());
    }

    @PutMapping("/approve-job/{jobId}")
    public ResponseEntity<JobDTO> approveJob(@PathVariable Long jobId) { // <-- FIXED TO JobDTO
        return ResponseEntity.ok(jobService.approveJob(jobId));
    }

    @GetMapping("/learning-videos")
    public ResponseEntity<List<com.halesotech.NEWGEN.jobhub.entity.VideoLesson>> getAllVideos() {
        return ResponseEntity.ok(jobService.getAllVideosForAdmin());
    }
}