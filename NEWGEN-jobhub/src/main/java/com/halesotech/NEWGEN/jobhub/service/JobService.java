package com.halesotech.NEWGEN.jobhub.service;

import com.halesotech.NEWGEN.jobhub.dto.JobDTO;
import com.halesotech.NEWGEN.jobhub.dto.JobRequest;
import com.halesotech.NEWGEN.jobhub.entity.Job;
import com.halesotech.NEWGEN.jobhub.entity.User;
import com.halesotech.NEWGEN.jobhub.entity.VideoLesson;
import com.halesotech.NEWGEN.jobhub.repository.JobRepository;
import com.halesotech.NEWGEN.jobhub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public Job createJob(JobRequest request) {
        User hrUser = getCurrentUser();
        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .location(request.getLocation())
                .jobType(request.getJobType())
                .salary(request.getSalary())
                .experienceRequired(request.getExperienceRequired())
                .employer(hrUser)
                .isActive(true)
                .build();
        return jobRepository.save(job);
    }

    public List<Job> getMyJobs() {
        User hrUser = getCurrentUser();
        return jobRepository.findByEmployer(hrUser);
    }

    public Page<JobDTO> getAllActiveJobs(String keyword, String location, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Job> jobs = jobRepository.searchActiveJobs(keyword, location, pageable);
        return jobs.map(this::mapToDTO);
    }

    public JobDTO approveJob(Long jobId) { // <--- Changed from Job to JobDTO
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setApproved(true);
        Job savedJob = jobRepository.save(job);
        return mapToDTO(savedJob); // <--- Use the mapper we already created
    }

    public List<JobDTO> getAllJobsForAdmin() {
        return jobRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private JobDTO mapToDTO(Job job) {
        return JobDTO.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .location(job.getLocation())
                .jobType(job.getJobType())
                .salary(job.getSalary())
                .experienceRequired(job.getExperienceRequired())
                .isActive(job.isActive())
                .isApproved(job.isApproved())
                .createdAt(job.getCreatedAt())
                .employerEmail(job.getEmployer() != null ? job.getEmployer().getEmail() : "Unknown")
                .build();
    }

    private final com.halesotech.NEWGEN.jobhub.repository.VideoLessonRepository videoLessonRepository;

    public List<com.halesotech.NEWGEN.jobhub.entity.VideoLesson> getAllVideosForAdmin() {
        return videoLessonRepository.findAll();
    }
}