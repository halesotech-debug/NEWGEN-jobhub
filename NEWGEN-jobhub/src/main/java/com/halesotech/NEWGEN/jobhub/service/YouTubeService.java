package com.halesotech.NEWGEN.jobhub.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class YouTubeService {

//    @Value("${AIzaSyA23_UY8yZ9HNQ7TQd9P0HJZUXqGYCV4zg}")
//    private String apiKey;

    @Value("${youtube.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public List<Map<String, String>> searchVideosForSkill(String skill) {
        List<Map<String, String>> results = new ArrayList<>();

        try {
            // Build the Real YouTube API URL
            String url = UriComponentsBuilder.fromHttpUrl("https://www.googleapis.com/youtube/v3/search")
                    .queryParam("part", "snippet")
                    .queryParam("maxResults", "1") // Top 1 video per skill
                    .queryParam("q", skill + " tutorial")
                    .queryParam("type", "video")
                    .queryParam("order", "viewCount") // Highest viewed video
                    .queryParam("key", apiKey)
                    .toUriString();

            Map<String, Object> response = restTemplate.getForObject(url, Map.class);

            if (response != null && response.containsKey("items")) {
                List<Map<String, Object>> items = (List<Map<String, Object>>) response.get("items");

                for (Map<String, Object> item : items) {
                    Map<String, Object> idMap = (Map<String, Object>) item.get("id");
                    Map<String, Object> snippet = (Map<String, Object>) item.get("snippet");

                    Map<String, String> video = new HashMap<>();
                    video.put("videoId", (String) idMap.get("videoId"));
                    video.put("title", (String) snippet.get("title"));
                    video.put("description", (String) snippet.get("description"));
                    results.add(video);
                }
            }
        } catch (Exception e) {
            System.err.println("YouTube API Error for skill [" + skill + "]: " + e.getMessage());
        }

        return results;
    }
}