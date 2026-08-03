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

        String interests = request.getInterests() != null
                ? String.join(", ", request.getInterests())
                : "general sightseeing";

        String prompt = String.format("""
                You are an expert travel planner AI.

                IMPORTANT RULES:
                - Return ONLY valid JSON.
                - Do NOT include explanations.
                - Do NOT include markdown.
                - Do NOT include text before or after JSON.
                - All strings must use double quotes.

                Create a %d-day itinerary for %s with a budget of %.2f INR.
                Travel style: %s
                Interests: %s

                Return EXACTLY this structure:

                {
                  "tripSummary": "string",
                  "dailyItinerary": [
                    {
                      "day": 1,
                      "title": "string",
                      "morning": "string",
                      "afternoon": "string",
                      "evening": "string",
                      "description": "string",
                      "meals": {
                        "breakfast": "string",
                        "lunch": "string",
                        "dinner": "string"
                      },
                      "accommodation": "string",
                      "activities": [
                        {
                          "name": "string",
                          "location": "string",
                          "time": "09:00",
                          "cost": 0,
                          "category": "sightseeing"
                        }
                      ],
                      "estimatedCost": 0
                    }
                  ],
                  "estimatedBudget": 0,
                  "totalBudget": 0,
                  "budgetBreakdown": {
                    "travel": 0,
                    "stay": 0,
                    "food": 0,
                    "activities": 0,
                    "miscellaneous": 0
                  },
                  "tips": ["string"],
                  "bestTimeToVisit": "string",
                  "localCuisine": ["string"],
                  "packingList": ["string"]
                }
                """,
                request.getDays(),
                request.getDestination(),
                request.getBudget(),
                request.getTravelStyle() != null ? request.getTravelStyle() : "balanced",
                interests
        );

        try {
            return chatClient.prompt()
                    .user(prompt)
                    .call()
                    .entity(AIResponse.class);
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate itinerary: " + e.getMessage(), e);
        }
    }
}
