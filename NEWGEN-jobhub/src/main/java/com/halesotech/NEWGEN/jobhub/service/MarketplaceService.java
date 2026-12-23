package com.halesotech.NEWGEN.jobhub.controller;

import com.halesotech.NEWGEN.jobhub.dto.CandidateDTO;
import com.halesotech.NEWGEN.jobhub.dto.QuotaDTO;
import com.halesotech.NEWGEN.jobhub.service.MarketplaceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/marketplace")
@RequiredArgsConstructor
public class MarketplaceController {

    private final MarketplaceService marketplaceService;

    @PostMapping("/admin/upload-candidates")
    public ResponseEntity<String> uploadCandidates(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(marketplaceService.uploadCandidates(file));
    }

    @GetMapping("/hr/quota")
    public ResponseEntity<QuotaDTO> getQuota() {
        return ResponseEntity.ok(marketplaceService.getCompanyQuota());
    }

    @GetMapping("/hr/candidates")
    public ResponseEntity<List<CandidateDTO>> getAllCandidates() {
        return ResponseEntity.ok(marketplaceService.getAllCandidates());
    }

    @PostMapping("/hr/view/{candidateId}")
    public ResponseEntity<CandidateDTO> viewCandidate(
            @PathVariable Long candidateId,
            @RequestParam String source) {
        return ResponseEntity.ok(marketplaceService.viewCandidate(candidateId, source));
    }

    @PostMapping("/hr/download/{candidateId}")
    public ResponseEntity<String> downloadCandidate(
            @PathVariable Long candidateId,
            @RequestParam String source) {
        return ResponseEntity.ok(marketplaceService.downloadCandidate(candidateId, source));
    }
}