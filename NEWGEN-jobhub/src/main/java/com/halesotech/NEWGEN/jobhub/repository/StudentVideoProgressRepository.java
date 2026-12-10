package com.halesotech.NEWGEN.jobhub.repository;

import com.halesotech.NEWGEN.jobhub.entity.Job;
import com.halesotech.NEWGEN.jobhub.entity.StudentVideoProgress;
import com.halesotech.NEWGEN.jobhub.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentVideoProgressRepository extends JpaRepository<StudentVideoProgress, Long> {
    List<StudentVideoProgress> findByStudentAndJob(User student, Job job);
    Optional<StudentVideoProgress> findByStudentAndJobAndSequenceNumber(User student, Job job, Integer sequenceNumber);
}