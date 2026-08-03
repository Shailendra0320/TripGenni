package com.major.trip_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AIResponse {
    private String tripSummary;
    private List<Map<String, Object>> dailyItinerary;
    private Double estimatedBudget;
    private Double totalBudget;
    private Map<String, Object> budgetBreakdown;
    private List<String> tips;
    private String bestTimeToVisit;
    private List<String> localCuisine;
    private List<String> packingList;
}
