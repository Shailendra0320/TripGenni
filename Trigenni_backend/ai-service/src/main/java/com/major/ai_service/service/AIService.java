package com.major.ai_service.service;

import com.major.ai_service.dto.AIRequest;
import com.major.ai_service.dto.AIResponse;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class AIService {

    private final ChatClient chatClient;

    public AIService(ChatClient chatClient) {
        this.chatClient = chatClient;
    }

    public AIResponse generateItinerary(AIRequest request) {

        String prompt = String.format("""
                You are an expert travel planner AI.

                IMPORTANT RULES:
                - Return ONLY valid JSON.
                - Do NOT include explanations.
                - Do NOT include markdown.
                - Do NOT include text before or after JSON.
                - All strings must use double quotes.
                - Activities must be an array of strings.

                Create a %d-day itinerary for %s with a budget of %.2f.
                Travel style: %s
                Interests: %s

                Return EXACTLY this structure:

                {
                  "tripSummary": "string",
                  "dailyItinerary": [
                    {
                      "day": 1,
                      "title": "string",
                      "activities": ["string"],
                      "estimatedCost": 0
                    }
                  ],
                  "estimatedBudget": 0,
                  "tips": ["string"]
                }
                """,
                request.getDays(),
                request.getDestination(),
                request.getBudget(),
                request.getTravelStyle(),
                String.join(", ", request.getInterests())
        );

        try {

            // Let Spring AI handle structured mapping
            return chatClient.prompt()
                    .user(prompt)
                    .call()
                    .entity(AIResponse.class);

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate itinerary: " + e.getMessage(), e);
        }
    }
}