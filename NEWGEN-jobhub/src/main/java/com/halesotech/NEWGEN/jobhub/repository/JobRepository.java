package com.halesotech.NEWGEN.jobhub.repository;

import com.halesotech.NEWGEN.jobhub.entity.Job;
import com.halesotech.NEWGEN.jobhub.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    // Find all jobs posted by a specific HR user
    List<Job> findByEmployer(User employer);

    // Find all active jobs (for students to browse)
    List<Job> findByIsActiveTrue();
}