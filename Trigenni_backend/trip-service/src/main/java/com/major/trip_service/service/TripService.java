package com.major.trip_service.service;

import com.major.trip_service.dto.AIRequest;
import com.major.trip_service.dto.AIResponse;
import com.major.trip_service.entity.*;
import com.major.trip_service.feign.AIServiceClient;
import com.major.trip_service.repo.ActivityRepository;
import com.major.trip_service.repo.ItineraryDayRepository;
import com.major.trip_service.repo.TripExpenseRepository;
import com.major.trip_service.repo.TripRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.*;

@Service
public class TripService {

    private final TripRepository tripRepo;
    private final ItineraryDayRepository dayRepo;
    private final ActivityRepository activityRepo;
    private final TripExpenseRepository expenseRepo;
    private final AIServiceClient aiServiceClient;

    public TripService(TripRepository tripRepo,
                       ItineraryDayRepository dayRepo,
                       ActivityRepository activityRepo,
                       TripExpenseRepository expenseRepo,
                       AIServiceClient aiServiceClient) {
        this.tripRepo = tripRepo;
        this.dayRepo = dayRepo;
        this.activityRepo = activityRepo;
        this.expenseRepo = expenseRepo;
        this.aiServiceClient = aiServiceClient;
    }

    // ================= TRIP CRUD =================

    public Trip createTrip(Trip trip) {
        if (trip.getStatus() == null) {
            trip.setStatus(TripStatus.PLANNING);
        }
        return tripRepo.save(trip);
    }
    // FIXED: Update trip with explicit field updates - WITH DEBUG LOGGING
    @Transactional
    public Trip updateTrip(UUID tripId, Trip updatedTrip) {
        Trip existingTrip = tripRepo.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found with id: " + tripId));

        System.out.println("========== UPDATE TRIP ==========");
        System.out.println("Trip ID: " + tripId);
        System.out.println("Existing trip - Starting Point: '" + existingTrip.getStartingPoint() + "'");
        System.out.println("Existing trip - Destination: '" + existingTrip.getDestination() + "'");
        System.out.println("Existing trip - Budget: " + existingTrip.getBudget());

        System.out.println("Updated trip data received:");
        System.out.println("  - startingPoint: '" + updatedTrip.getStartingPoint() + "'");
        System.out.println("  - destination: '" + updatedTrip.getDestination() + "'");
        System.out.println("  - startDate: " + updatedTrip.getStartDate());
        System.out.println("  - endDate: " + updatedTrip.getEndDate());
        System.out.println("  - budget: " + updatedTrip.getBudget());
        System.out.println("  - status: " + updatedTrip.getStatus());
        System.out.println("  - description: '" + updatedTrip.getDescription() + "'");

        // Update starting point (allow empty string to clear it)
        if (updatedTrip.getStartingPoint() != null) {
            existingTrip.setStartingPoint(updatedTrip.getStartingPoint());
            System.out.println("  ✅ Updated startingPoint to: '" + updatedTrip.getStartingPoint() + "'");
        }

        // Update destination
        if (updatedTrip.getDestination() != null && !updatedTrip.getDestination().isEmpty()) {
            existingTrip.setDestination(updatedTrip.getDestination());
            System.out.println("  ✅ Updated destination to: '" + updatedTrip.getDestination() + "'");
        }

        // Update start date
        if (updatedTrip.getStartDate() != null) {
            existingTrip.setStartDate(updatedTrip.getStartDate());
            System.out.println("  ✅ Updated startDate to: " + updatedTrip.getStartDate());
        }

        // Update end date
        if (updatedTrip.getEndDate() != null) {
            existingTrip.setEndDate(updatedTrip.getEndDate());
            System.out.println("  ✅ Updated endDate to: " + updatedTrip.getEndDate());
        }

        // Update budget
        if (updatedTrip.getBudget() != null) {
            existingTrip.setBudget(updatedTrip.getBudget());
            System.out.println("  ✅ Updated budget to: " + updatedTrip.getBudget());
        }

        // Update status
        if (updatedTrip.getStatus() != null) {
            existingTrip.setStatus(updatedTrip.getStatus());
            System.out.println("  ✅ Updated status to: " + updatedTrip.getStatus());
        }

        // Update description
        if (updatedTrip.getDescription() != null) {
            existingTrip.setDescription(updatedTrip.getDescription());
            System.out.println("  ✅ Updated description to: '" + updatedTrip.getDescription() + "'");
        }

        existingTrip.setUpdatedAt(java.time.LocalDate.now());

        Trip saved = tripRepo.save(existingTrip);

        System.out.println("After save - Starting Point: '" + saved.getStartingPoint() + "'");
        System.out.println("After save - Destination: '" + saved.getDestination() + "'");
        System.out.println("==================================");

        return saved;
    }
    // FIXED: Update trip with explicit field updates
    // FIXED: Update trip with explicit field updates - ALSO HANDLES EMPTY STRINGS
//    @Transactional
//    public Trip updateTrip(UUID tripId, Trip updatedTrip) {
//        Trip existingTrip = tripRepo.findById(tripId)
//                .orElseThrow(() -> new RuntimeException("Trip not found with id: " + tripId));
//
//        System.out.println("🔄 Updating trip: " + tripId);
//        System.out.println("   Received updatedTrip: " + updatedTrip);
//
//        // Update fields - treat empty string as valid update (user wants to clear it)
//        // Starting Point - update even if empty string
//        if (updatedTrip.getStartingPoint() != null) {
//            existingTrip.setStartingPoint(updatedTrip.getStartingPoint().trim());
//            System.out.println("   ✅ Updated startingPoint to: '" + updatedTrip.getStartingPoint() + "'");
//        }
//
//        // Destination - update even if empty string
//        if (updatedTrip.getDestination() != null && !updatedTrip.getDestination().isEmpty()) {
//            existingTrip.setDestination(updatedTrip.getDestination().trim());
//            System.out.println("   ✅ Updated destination to: '" + updatedTrip.getDestination() + "'");
//        }
//
//        // Start Date
//        if (updatedTrip.getStartDate() != null) {
//            existingTrip.setStartDate(updatedTrip.getStartDate());
//            System.out.println("   ✅ Updated startDate to: " + updatedTrip.getStartDate());
//        }
//
//        // End Date
//        if (updatedTrip.getEndDate() != null) {
//            existingTrip.setEndDate(updatedTrip.getEndDate());
//            System.out.println("   ✅ Updated endDate to: " + updatedTrip.getEndDate());
//        }
//
//        // Budget
//        if (updatedTrip.getBudget() != null) {
//            existingTrip.setBudget(updatedTrip.getBudget());
//            System.out.println("   ✅ Updated budget to: " + updatedTrip.getBudget());
//        }
//
//        // Status
//        if (updatedTrip.getStatus() != null) {
//            existingTrip.setStatus(updatedTrip.getStatus());
//            System.out.println("   ✅ Updated status to: " + updatedTrip.getStatus());
//        }
//
//        // Description - update even if empty string
//        if (updatedTrip.getDescription() != null) {
//            existingTrip.setDescription(updatedTrip.getDescription());
//            System.out.println("   ✅ Updated description to: '" + updatedTrip.getDescription() + "'");
//        }
//
//        existingTrip.setUpdatedAt(java.time.LocalDate.now());
//
//        Trip saved = tripRepo.save(existingTrip);
//        System.out.println("✅ Trip saved successfully: " + saved);
//
//        return saved;
//    }

    @Transactional
    public Trip updateTripStatus(UUID tripId, TripStatus status) {
        Trip existingTrip = tripRepo.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found with id: " + tripId));

        existingTrip.setStatus(status);
        existingTrip.setUpdatedAt(java.time.LocalDate.now());
        return tripRepo.save(existingTrip);
    }

    public Trip getTrip(UUID tripId) {
        return tripRepo.findById(tripId).orElse(null);
    }

    public List<Trip> getTripsByUser(UUID userId) {
        return tripRepo.findAllByUserId(userId);
    }

    @Transactional
    public void deleteTrip(UUID tripId) {
        List<ItineraryDay> itinerary = getItinerary(tripId);
        for (ItineraryDay day : itinerary) {
            if (day.getActivities() != null && !day.getActivities().isEmpty()) {
                activityRepo.deleteAll(day.getActivities());
            }
        }
        dayRepo.deleteAll(itinerary);

        List<TripExpense> expenses = getExpenses(tripId);
        if (!expenses.isEmpty()) {
            expenseRepo.deleteAll(expenses);
        }

        tripRepo.deleteById(tripId);
    }

    // ================= ITINERARY & EXPENSES =================

    public List<ItineraryDay> getItinerary(UUID tripId) {
        return dayRepo.findAllByTripId(tripId);
    }

    public List<TripExpense> getExpenses(UUID tripId) {
        return expenseRepo.findAllByTripId(tripId);
    }

    public ItineraryDay addItineraryDay(ItineraryDay day) {
        return dayRepo.save(day);
    }

    @Transactional
    public List<ItineraryDay> addFullItinerary(UUID tripId, List<ItineraryDay> itinerary) {
        List<ItineraryDay> savedDays = new ArrayList<>();
        for (int i = 0; i < itinerary.size(); i++) {
            ItineraryDay day = itinerary.get(i);
            day.setTripId(tripId);
            day.setDayNumber(i + 1);
            ItineraryDay savedDay = dayRepo.save(day);
            if (day.getActivities() != null) {
                for (Activity act : day.getActivities()) {
                    act.setItineraryDayId(savedDay.getId());
                    activityRepo.save(act);
                }
            }
            savedDays.add(savedDay);
        }
        return savedDays;
    }

    public Activity addActivity(Activity activity) {
        return activityRepo.save(activity);
    }

    public List<Activity> getActivities(UUID dayId) {
        return activityRepo.findAllByItineraryDayId(dayId);
    }

    public TripExpense addExpense(TripExpense expense) {
        return expenseRepo.save(expense);
    }

    // ================= AI TRIP CREATION =================

    @Transactional
    public Trip createTripWithAI(Trip trip, List<String> interests) {
        if (trip.getUserId() == null) {
            throw new RuntimeException("User ID required");
        }

        if (trip.getStatus() == null) {
            trip.setStatus(TripStatus.PLANNING);
        }

        Trip savedTrip = tripRepo.save(trip);

        long days = java.time.temporal.ChronoUnit.DAYS.between(trip.getStartDate(), trip.getEndDate()) + 1;

        AIRequest request = new AIRequest(
                savedTrip.getDestination(),
                (int) days,
                savedTrip.getBudget(),
                "standard",
                interests != null ? interests : List.of()
        );

        try {
            AIResponse response = aiServiceClient.generateItinerary(request);

            if (response != null && response.getDailyItinerary() != null) {
                for (Map<String, Object> dayMap : response.getDailyItinerary()) {
                    ItineraryDay day = new ItineraryDay();
                    day.setTripId(savedTrip.getId());
                    Object dayNumber = dayMap.get("day");
                    day.setDayNumber(dayNumber != null ? Integer.parseInt(dayNumber.toString()) : 1);
                    day.setTitle((String) dayMap.get("title"));
                    Object description = dayMap.get("description");
                    if (description == null) {
                        description = dayMap.get("morning");
                    }
                    day.setDescription(description != null ? description.toString() : null);
                    Object estimatedCost = dayMap.get("estimatedCost");
                    day.setEstimatedCost(estimatedCost != null ? Double.parseDouble(estimatedCost.toString()) : 0.0);
                    day = dayRepo.save(day);

                    Object activitiesObj = dayMap.get("activities");
                    if (activitiesObj instanceof List<?> activities) {
                        for (Object activityItem : activities) {
                            Activity act = new Activity();
                            act.setItineraryDayId(day.getId());

                            if (activityItem instanceof Map<?, ?> actMap) {
                                Object name = actMap.get("name");
                                Object location = actMap.get("location");
                                Object time = actMap.get("time");
                                Object cost = actMap.get("cost");
                                Object category = actMap.get("category");

                                act.setActivityName(name != null ? name.toString() : "Activity");
                                act.setLocation(location != null ? location.toString() : savedTrip.getDestination());
                                if (time != null && !time.toString().isBlank()) {
                                    try {
                                        act.setTime(LocalTime.parse(time.toString()));
                                    } catch (Exception ignored) {
                                        act.setTime(LocalTime.of(9, 0));
                                    }
                                }
                                act.setCost(cost != null ? Double.parseDouble(cost.toString()) : 0.0);
                                act.setCategory(category != null ? category.toString() : "general");
                            } else if (activityItem != null) {
                                act.setActivityName(activityItem.toString());
                                act.setLocation(savedTrip.getDestination());
                                act.setTime(LocalTime.of(9, 0));
                                act.setCost(0.0);
                                act.setCategory("general");
                            } else {
                                continue;
                            }

                            activityRepo.save(act);
                        }
                    }
                }

                Double estimatedBudget = response.getEstimatedBudget();
                if (estimatedBudget != null && estimatedBudget > 0) {
                    TripExpense exp = new TripExpense();
                    exp.setTripId(savedTrip.getId());
                    exp.setCategory("AI_ESTIMATE");
                    exp.setAmount(estimatedBudget);
                    exp.setCurrency("INR");
                    expenseRepo.save(exp);
                }
            }
        } catch (Exception e) {
            System.err.println("AI Error: " + e.getMessage());
        }

        return savedTrip;
    }
}

//package com.major.trip_service.service;
//
//import com.major.trip_service.dto.AIRequest;
//import com.major.trip_service.dto.AIResponse;
//import com.major.trip_service.entity.*;
//import com.major.trip_service.feign.AIServiceClient;
//import com.major.trip_service.repo.ActivityRepository;
//import com.major.trip_service.repo.ItineraryDayRepository;
//import com.major.trip_service.repo.TripExpenseRepository;
//import com.major.trip_service.repo.TripRepository;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.time.LocalTime;
//import java.util.*;
//
//@Service
//public class TripService {
//
//    private final TripRepository tripRepo;
//    private final ItineraryDayRepository dayRepo;
//    private final ActivityRepository activityRepo;
//    private final TripExpenseRepository expenseRepo;
//    private final AIServiceClient aiServiceClient;
//
//    public TripService(TripRepository tripRepo,
//                       ItineraryDayRepository dayRepo,
//                       ActivityRepository activityRepo,
//                       TripExpenseRepository expenseRepo,
//                       AIServiceClient aiServiceClient) {
//        this.tripRepo = tripRepo;
//        this.dayRepo = dayRepo;
//        this.activityRepo = activityRepo;
//        this.expenseRepo = expenseRepo;
//        this.aiServiceClient = aiServiceClient;
//    }
//
//    // ================= TRIP CRUD =================
//
//    /**
//     * Create a new trip
//     * @param trip Trip entity to save
//     * @return Saved trip
//     */
//    public Trip createTrip(Trip trip) {
//        if (trip.getStatus() == null) {
//            trip.setStatus(TripStatus.PLANNING);
//        }
//        return tripRepo.save(trip);
//    }
//
//    /**
//     * Update an existing trip - FIXED VERSION
//     * @param tripId ID of the trip to update
//     * @param updatedTrip Trip object with updated values
//     * @return Updated trip
//     */
//    @Transactional
//    public Trip updateTrip(UUID tripId, Trip updatedTrip) {
//        // Find existing trip or throw exception
//        Trip existingTrip = tripRepo.findById(tripId)
//                .orElseThrow(() -> new RuntimeException("Trip not found with id: " + tripId));
//
//        // Update only the fields that are provided (not null)
//        // This ensures we only update what the user actually changed
//
//        // Update starting point
//        if (updatedTrip.getStartingPoint() != null) {
//            existingTrip.setStartingPoint(updatedTrip.getStartingPoint());
//        }
//
//        // Update destination
//        if (updatedTrip.getDestination() != null) {
//            existingTrip.setDestination(updatedTrip.getDestination());
//        }
//
//        // Update start date
//        if (updatedTrip.getStartDate() != null) {
//            existingTrip.setStartDate(updatedTrip.getStartDate());
//        }
//
//        // Update end date
//        if (updatedTrip.getEndDate() != null) {
//            existingTrip.setEndDate(updatedTrip.getEndDate());
//        }
//
//        // Update budget
//        if (updatedTrip.getBudget() != null) {
//            existingTrip.setBudget(updatedTrip.getBudget());
//        }
//
//        // Update status
//        if (updatedTrip.getStatus() != null) {
//            existingTrip.setStatus(updatedTrip.getStatus());
//        }
//
//        // Update description
//        if (updatedTrip.getDescription() != null) {
//            existingTrip.setDescription(updatedTrip.getDescription());
//        }
//
//        // Update timestamp
//        existingTrip.setUpdatedAt(java.time.LocalDate.now());
//
//        // Save and return updated trip
//        return tripRepo.save(existingTrip);
//    }
//
//    /**
//     * Update only the trip status
//     * @param tripId ID of the trip
//     * @param status New status
//     * @return Updated trip
//     */
//    @Transactional
//    public Trip updateTripStatus(UUID tripId, TripStatus status) {
//        Trip existingTrip = tripRepo.findById(tripId)
//                .orElseThrow(() -> new RuntimeException("Trip not found with id: " + tripId));
//
//        existingTrip.setStatus(status);
//        existingTrip.setUpdatedAt(java.time.LocalDate.now());
//
//        return tripRepo.save(existingTrip);
//    }
//
//    /**
//     * Get trip by ID
//     * @param tripId Trip ID
//     * @return Trip entity or null
//     */
//    public Trip getTrip(UUID tripId) {
//        return tripRepo.findById(tripId).orElse(null);
//    }
//
//    /**
//     * Get all trips for a user
//     * @param userId User ID
//     * @return List of trips
//     */
//    public List<Trip> getTripsByUser(UUID userId) {
//        return tripRepo.findAllByUserId(userId);
//    }
//
//    /**
//     * Delete a trip and all related data
//     * @param tripId Trip ID to delete
//     */
//    @Transactional
//    public void deleteTrip(UUID tripId) {
//        // First, delete all itinerary days and their activities
//        List<ItineraryDay> itinerary = getItinerary(tripId);
//        for (ItineraryDay day : itinerary) {
//            if (day.getActivities() != null && !day.getActivities().isEmpty()) {
//                activityRepo.deleteAll(day.getActivities());
//            }
//        }
//        dayRepo.deleteAll(itinerary);
//
//        // Delete all expenses
//        List<TripExpense> expenses = getExpenses(tripId);
//        if (!expenses.isEmpty()) {
//            expenseRepo.deleteAll(expenses);
//        }
//
//        // Finally, delete the trip itself
//        tripRepo.deleteById(tripId);
//    }
//
//    // ================= ITINERARY & EXPENSES =================
//
//    /**
//     * Get all itinerary days for a trip
//     * @param tripId Trip ID
//     * @return List of itinerary days
//     */
//    public List<ItineraryDay> getItinerary(UUID tripId) {
//        return dayRepo.findAllByTripId(tripId);
//    }
//
//    /**
//     * Get all expenses for a trip
//     * @param tripId Trip ID
//     * @return List of expenses
//     */
//    public List<TripExpense> getExpenses(UUID tripId) {
//        return expenseRepo.findAllByTripId(tripId);
//    }
//
//    /**
//     * Add a single itinerary day
//     * @param day Itinerary day to add
//     * @return Saved itinerary day
//     */
//    public ItineraryDay addItineraryDay(ItineraryDay day) {
//        return dayRepo.save(day);
//    }
//
//    /**
//     * Add a full itinerary (multiple days) to a trip
//     * @param tripId Trip ID
//     * @param itinerary List of itinerary days
//     * @return List of saved itinerary days
//     */
//    @Transactional
//    public List<ItineraryDay> addFullItinerary(UUID tripId, List<ItineraryDay> itinerary) {
//        List<ItineraryDay> savedDays = new ArrayList<>();
//        for (int i = 0; i < itinerary.size(); i++) {
//            ItineraryDay day = itinerary.get(i);
//            day.setTripId(tripId);
//            day.setDayNumber(i + 1);
//            ItineraryDay savedDay = dayRepo.save(day);
//
//            if (day.getActivities() != null) {
//                for (Activity act : day.getActivities()) {
//                    act.setItineraryDayId(savedDay.getId());
//                    activityRepo.save(act);
//                }
//            }
//            savedDays.add(savedDay);
//        }
//        return savedDays;
//    }
//
//    /**
//     * Add a single activity
//     * @param activity Activity to add
//     * @return Saved activity
//     */
//    public Activity addActivity(Activity activity) {
//        return activityRepo.save(activity);
//    }
//
//    /**
//     * Get all activities for an itinerary day
//     * @param dayId Itinerary day ID
//     * @return List of activities
//     */
//    public List<Activity> getActivities(UUID dayId) {
//        return activityRepo.findAllByItineraryDayId(dayId);
//    }
//
//    /**
//     * Add an expense to a trip
//     * @param expense Expense to add
//     * @return Saved expense
//     */
//    public TripExpense addExpense(TripExpense expense) {
//        return expenseRepo.save(expense);
//    }
//
//    // ================= AI TRIP CREATION =================
//
//    /**
//     * Create a trip with AI-generated itinerary
//     * @param trip Trip entity
//     * @param interests List of user interests
//     * @return Saved trip with AI itinerary
//     */
//    @Transactional
//    public Trip createTripWithAI(Trip trip, List<String> interests) {
//        // Validate user ID
//        if (trip.getUserId() == null) {
//            throw new RuntimeException("User ID required");
//        }
//
//        // Set default status if not set
//        if (trip.getStatus() == null) {
//            trip.setStatus(TripStatus.PLANNING);
//        }
//
//        // Save trip first
//        Trip savedTrip = tripRepo.save(trip);
//
//        // Calculate total days
//        long days = java.time.temporal.ChronoUnit.DAYS.between(trip.getStartDate(), trip.getEndDate()) + 1;
//
//        // Prepare AI request
//        AIRequest request = new AIRequest(
//                savedTrip.getDestination(),
//                (int) days,
//                savedTrip.getBudget(),
//                "standard",
//                interests != null ? interests : List.of()
//        );
//
//        try {
//            // Call AI Service via Feign client
//            AIResponse response = aiServiceClient.generateItinerary(request);
//
//            if (response != null && response.getDailyItinerary() != null) {
//                // Save each day's itinerary
//                for (Map<String, Object> dayMap : response.getDailyItinerary()) {
//                    ItineraryDay day = new ItineraryDay();
//                    day.setTripId(savedTrip.getId());
//                    day.setDayNumber((Integer) dayMap.get("day"));
//                    day.setTitle((String) dayMap.get("title"));
//                    day.setDescription((String) dayMap.get("description"));
//                    day.setEstimatedCost(Double.parseDouble(dayMap.get("estimatedCost").toString()));
//                    day = dayRepo.save(day);
//
//                    // Save activities for the day
//                    List<Map<String, Object>> activities = (List<Map<String, Object>>) dayMap.get("activities");
//                    if (activities != null) {
//                        for (Map<String, Object> actMap : activities) {
//                            Activity act = new Activity();
//                            act.setItineraryDayId(day.getId());
//                            act.setActivityName((String) actMap.get("name"));
//                            act.setLocation((String) actMap.get("location"));
//                            if (actMap.get("time") != null) {
//                                act.setTime(LocalTime.parse(actMap.get("time").toString()));
//                            }
//                            act.setCost(Double.parseDouble(actMap.get("cost").toString()));
//                            act.setCategory((String) actMap.get("category"));
//                            activityRepo.save(act);
//                        }
//                    }
//                }
//
//                // Save AI estimated budget as an expense
//                Double estimatedBudget = response.getEstimatedBudget();
//                if (estimatedBudget != null) {
//                    TripExpense exp = new TripExpense();
//                    exp.setTripId(savedTrip.getId());
//                    exp.setCategory("AI_ESTIMATE");
//                    exp.setAmount(estimatedBudget);
//                    exp.setCurrency("INR");
//                    expenseRepo.save(exp);
//                }
//            }
//        } catch (Exception e) {
//            System.err.println("AI Error: " + e.getMessage());
//        }
//
//        return savedTrip;
//    }
//}



//package com.major.trip_service.service;
//
//import com.major.trip_service.dto.AIRequest;
//import com.major.trip_service.dto.AIResponse;
//import com.major.trip_service.entity.*;
//import com.major.trip_service.feign.AIServiceClient;
//import com.major.trip_service.repo.ActivityRepository;
//import com.major.trip_service.repo.ItineraryDayRepository;
//import com.major.trip_service.repo.TripExpenseRepository;
//import com.major.trip_service.repo.TripRepository;
//import org.springframework.beans.BeanUtils;
//import org.springframework.beans.BeanWrapper;
//import org.springframework.beans.BeanWrapperImpl;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.beans.PropertyDescriptor;
//import java.time.LocalTime;
//import java.util.*;
//
//@Service
//public class TripService {
//
//    private final TripRepository tripRepo;
//    private final ItineraryDayRepository dayRepo;
//    private final ActivityRepository activityRepo;
//    private final TripExpenseRepository expenseRepo;
//    private final AIServiceClient aiServiceClient;
//
//    public TripService(TripRepository tripRepo,
//                       ItineraryDayRepository dayRepo,
//                       ActivityRepository activityRepo,
//                       TripExpenseRepository expenseRepo,
//                       AIServiceClient aiServiceClient) {
//        this.tripRepo = tripRepo;
//        this.dayRepo = dayRepo;
//        this.activityRepo = activityRepo;
//        this.expenseRepo = expenseRepo;
//        this.aiServiceClient = aiServiceClient;
//    }
//
//    // ================= TRIP CRUD =================
//
//
//
//    public Trip createTrip(Trip trip) {
//        if (trip.getStatus() == null) {
//            trip.setStatus(TripStatus.PLANNING);
//        }
//        return tripRepo.save(trip);
//    }
//
//    @Transactional
//    public Trip updateTrip(UUID tripId, Trip updatedTrip) {
//        Trip existingTrip = tripRepo.findById(tripId)
//                .orElseThrow(() -> new RuntimeException("Trip not found with id: " + tripId));
//
//        // Use BeanUtils for dynamic mapping to avoid 100+ lines of hardcoded setters
//        BeanUtils.copyProperties(updatedTrip, existingTrip, getNullPropertyNames(updatedTrip));
//
//        existingTrip.setId(tripId);
//        existingTrip.setUpdatedAt(java.time.LocalDate.now());
//
//        return tripRepo.saveAndFlush(existingTrip);
//    }
//
//    @Transactional
//    public Trip updateTripStatus(UUID tripId, TripStatus status) {
//        Trip existingTrip = tripRepo.findById(tripId)
//                .orElseThrow(() -> new RuntimeException("Trip not found with id: " + tripId));
//
//        existingTrip.setStatus(status);
//        existingTrip.setUpdatedAt(java.time.LocalDate.now());
//
//        return tripRepo.saveAndFlush(existingTrip);
//    }
//
//    private String[] getNullPropertyNames(Object source) {
//        final BeanWrapper src = new BeanWrapperImpl(source);
//        PropertyDescriptor[] pds = src.getPropertyDescriptors();
//        Set<String> emptyNames = new HashSet<>();
//
//        emptyNames.add("id");
//        emptyNames.add("userId");
//        emptyNames.add("createdAt");
//
//        for (PropertyDescriptor pd : pds) {
//            Object srcValue = src.getPropertyValue(pd.getName());
//            if (srcValue == null) emptyNames.add(pd.getName());
//        }
//        return emptyNames.toArray(new String[0]);
//    }
//
//    public Trip getTrip(UUID tripId) {
//        return tripRepo.findById(tripId).orElse(null);
//    }
//
//    public List<Trip> getTripsByUser(UUID userId) {
//        return tripRepo.findAllByUserId(userId);
//    }
//
//    @Transactional
//    public void deleteTrip(UUID tripId) {
//        List<ItineraryDay> itinerary = getItinerary(tripId);
//        for (ItineraryDay day : itinerary) {
//            if (day.getActivities() != null && !day.getActivities().isEmpty()) {
//                activityRepo.deleteAll(day.getActivities());
//            }
//        }
//        dayRepo.deleteAll(itinerary);
//
//        List<TripExpense> expenses = getExpenses(tripId);
//        if (!expenses.isEmpty()) expenseRepo.deleteAll(expenses);
//
//        tripRepo.deleteById(tripId);
//    }
//
//    // ================= ITINERARY & EXPENSES =================
//
//    public List<ItineraryDay> getItinerary(UUID tripId) {
//        return dayRepo.findAllByTripId(tripId);
//    }
//
//    public List<TripExpense> getExpenses(UUID tripId) {
//        return expenseRepo.findAllByTripId(tripId);
//    }
//
//    public ItineraryDay addItineraryDay(ItineraryDay day) {
//        return dayRepo.save(day);
//    }
//
//    @Transactional
//    public List<ItineraryDay> addFullItinerary(UUID tripId, List<ItineraryDay> itinerary) {
//        List<ItineraryDay> savedDays = new ArrayList<>();
//        for (int i = 0; i < itinerary.size(); i++) {
//            ItineraryDay day = itinerary.get(i);
//            day.setTripId(tripId);
//            day.setDayNumber(i + 1);
//            ItineraryDay savedDay = dayRepo.save(day);
//            if (day.getActivities() != null) {
//                for (Activity act : day.getActivities()) {
//                    act.setItineraryDayId(savedDay.getId());
//                    activityRepo.save(act);
//                }
//            }
//            savedDays.add(savedDay);
//        }
//        return savedDays;
//    }
//
//    public Activity addActivity(Activity activity) {
//        return activityRepo.save(activity);
//    }
//
//    public List<Activity> getActivities(UUID dayId) {
//        return activityRepo.findAllByItineraryDayId(dayId);
//    }
//
//    public TripExpense addExpense(TripExpense expense) {
//        return expenseRepo.save(expense);
//    }
//
//    // ================= AI TRIP CREATION (INR ONLY) =================
//
//    @Transactional
//    public Trip createTripWithAI(Trip trip, List<String> interests) {
//        if (trip.getUserId() == null) throw new RuntimeException("User ID required");
//
//        if (trip.getStatus() == null) trip.setStatus(TripStatus.PLANNING);
//        Trip savedTrip = tripRepo.save(trip);
//
//        long days = java.time.temporal.ChronoUnit.DAYS.between(trip.getStartDate(), trip.getEndDate()) + 1;
//
//        AIRequest request = new AIRequest(savedTrip.getDestination(), (int)days, savedTrip.getBudget(), "standard", interests != null ? interests : List.of());
//
//        try {
//            AIResponse response = aiServiceClient.generateItinerary(request);
//            if (response != null && response.getDailyItinerary() != null) {
//                for (Map<String, Object> dayMap : response.getDailyItinerary()) {
//                    ItineraryDay day = new ItineraryDay();
//                    day.setTripId(savedTrip.getId());
//                    day.setDayNumber((Integer) dayMap.get("day"));
//                    day.setTitle((String) dayMap.get("title"));
//                    day.setDescription((String) dayMap.get("description"));
//                    day.setEstimatedCost(Double.parseDouble(dayMap.get("estimatedCost").toString()));
//                    day = dayRepo.save(day);
//
//                    List<Map<String, Object>> activities = (List<Map<String, Object>>) dayMap.get("activities");
//                    if (activities != null) {
//                        for (Map<String, Object> actMap : activities) {
//                            Activity act = new Activity();
//                            act.setItineraryDayId(day.getId());
//                            act.setActivityName((String) actMap.get("name"));
//                            act.setLocation((String) actMap.get("location"));
//                            if (actMap.get("time") != null) act.setTime(LocalTime.parse(actMap.get("time").toString()));
//                            act.setCost(Double.parseDouble(actMap.get("cost").toString()));
//                            act.setCategory((String) actMap.get("category"));
//                            activityRepo.save(act);
//                        }
//                    }
//                }
//
//                // FIXED: Using Double (Capital D) to allow null check
//                Double estimatedBudget = response.getEstimatedBudget();
//                if (estimatedBudget != null) {
//                    TripExpense exp = new TripExpense();
//                    exp.setTripId(savedTrip.getId());
//                    exp.setCategory("AI_ESTIMATE");
//                    exp.setAmount(estimatedBudget);
//                    exp.setCurrency("INR");
//                    expenseRepo.save(exp);
//                }
//            }
//        } catch (Exception e) {
//            System.err.println("AI Error: " + e.getMessage());
//        }
//        return savedTrip;
//    }
//}




//package com.major.trip_service.service;
//
//import com.major.trip_service.dto.AIRequest;
//import com.major.trip_service.dto.AIResponse;
//import com.major.trip_service.entity.Activity;
//import com.major.trip_service.entity.ItineraryDay;
//import com.major.trip_service.entity.Trip;
//import com.major.trip_service.entity.TripExpense;
//import com.major.trip_service.feign.AIServiceClient;
//import com.major.trip_service.repo.ActivityRepository;
//import com.major.trip_service.repo.ItineraryDayRepository;
//import com.major.trip_service.repo.TripExpenseRepository;
//import com.major.trip_service.repo.TripRepository;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.time.LocalTime;
//import java.util.ArrayList;
//import java.util.List;
//import java.util.Map;
//import java.util.UUID;
//
//@Service
//public class TripService {
//
//    private final TripRepository tripRepo;
//    private final ItineraryDayRepository dayRepo;
//    private final ActivityRepository activityRepo;
//    private final TripExpenseRepository expenseRepo;
//    private final AIServiceClient aiServiceClient;
//
//    public TripService(TripRepository tripRepo,
//                       ItineraryDayRepository dayRepo,
//                       ActivityRepository activityRepo,
//                       TripExpenseRepository expenseRepo,
//                       AIServiceClient aiServiceClient) {
//        this.tripRepo = tripRepo;
//        this.dayRepo = dayRepo;
//        this.activityRepo = activityRepo;
//        this.expenseRepo = expenseRepo;
//        this.aiServiceClient = aiServiceClient;
//    }
//
//    // ================= TRIP CRUD =================
//    public Trip createTrip(Trip trip) {
//        if (trip.getStatus() == null) {
//            trip.setStatus(com.major.trip_service.entity.TripStatus.PLANNING);
//        }
//        return tripRepo.save(trip);
//    }
//
//    public Trip updateTrip(Trip trip) {
//        return tripRepo.save(trip);
//    }
//
//    public Trip getTrip(UUID tripId) {
//        return tripRepo.findById(tripId).orElse(null);
//    }
//
//    public List<Trip> getTripsByUser(UUID userId) {
//        return tripRepo.findAllByUserId(userId);
//    }
//
//    @Transactional
//    public void deleteTrip(UUID tripId) {
//        // Delete related itinerary days and activities
//        List<ItineraryDay> itinerary = getItinerary(tripId);
//        for (ItineraryDay day : itinerary) {
//            if (day.getActivities() != null && !day.getActivities().isEmpty()) {
//                activityRepo.deleteAll(day.getActivities());
//            }
//        }
//        dayRepo.deleteAll(itinerary);
//
//        // Delete expenses
//        List<TripExpense> expenses = getExpenses(tripId);
//        if (!expenses.isEmpty()) {
//            expenseRepo.deleteAll(expenses);
//        }
//
//        // Delete trip
//        tripRepo.deleteById(tripId);
//    }
//
//    // ================= ITINERARY =================
//    public ItineraryDay addItineraryDay(ItineraryDay day) {
//        return dayRepo.save(day);
//    }
//
//    public List<ItineraryDay> getItinerary(UUID tripId) {
//        return dayRepo.findAllByTripId(tripId);
//    }
//
//    public List<ItineraryDay> addFullItinerary(UUID tripId, List<ItineraryDay> itinerary) {
//        List<ItineraryDay> savedDays = new ArrayList<>();
//        for (int i = 0; i < itinerary.size(); i++) {
//            ItineraryDay day = itinerary.get(i);
//            day.setTripId(tripId);
//            day.setDayNumber(i + 1);
//            ItineraryDay savedDay = dayRepo.save(day);
//
//            if (day.getActivities() != null && !day.getActivities().isEmpty()) {
//                for (Activity activity : day.getActivities()) {
//                    activity.setItineraryDayId(savedDay.getId());
//                    activityRepo.save(activity);
//                }
//            }
//            savedDays.add(savedDay);
//        }
//        return savedDays;
//    }
//
//    // ================= ACTIVITIES =================
//    public Activity addActivity(Activity activity) {
//        return activityRepo.save(activity);
//    }
//
//    public List<Activity> getActivities(UUID dayId) {
//        return activityRepo.findAllByItineraryDayId(dayId);
//    }
//
//    // ================= EXPENSES =================
//    public TripExpense addExpense(TripExpense expense) {
//        return expenseRepo.save(expense);
//    }
//
//    public List<TripExpense> getExpenses(UUID tripId) {
//        return expenseRepo.findAllByTripId(tripId);
//    }
//
//    // ================= AI TRIP CREATION =================
//    public Trip createTripWithAI(Trip trip, List<String> interests) {
//        // 1. Ownership/Validation Check
//        if (trip.getUserId() == null) {
//            throw new RuntimeException("Unauthorized: Trip must be associated with a User ID");
//        }
//
//        // Set default status if not set
//        if (trip.getStatus() == null) {
//            trip.setStatus(com.major.trip_service.entity.TripStatus.PLANNING);
//        }
//
//        // Save trip first
//        Trip savedTrip = tripRepo.save(trip);
//
//        // Prepare AI request
//        long daysBetween = java.time.temporal.ChronoUnit.DAYS.between(trip.getStartDate(), trip.getEndDate());
//        int totalDays = (int) daysBetween + 1;
//
//        AIRequest aiRequest = new AIRequest(
//                savedTrip.getDestination(),
//                totalDays,
//                savedTrip.getBudget(),
//                "standard",
//                interests != null ? interests : List.of()
//        );
//
//        try {
//            // Call AI Service via Feign
//            AIResponse aiResponse = aiServiceClient.generateItinerary(aiRequest);
//
//            // Save ItineraryDays + Activities from AI response
//            if (aiResponse != null && aiResponse.getDailyItinerary() != null) {
//                for (Map<String, Object> dayMap : aiResponse.getDailyItinerary()) {
//                    ItineraryDay day = new ItineraryDay();
//                    day.setTripId(savedTrip.getId());
//                    day.setDayNumber((Integer) dayMap.get("day"));
//                    day.setTitle((String) dayMap.get("title"));
//                    day.setDescription((String) dayMap.get("description"));
//                    day.setEstimatedCost(Double.parseDouble(dayMap.get("estimatedCost").toString()));
//                    day = dayRepo.save(day);
//
//                    List<Map<String, Object>> activities = (List<Map<String, Object>>) dayMap.get("activities");
//                    if (activities != null) {
//                        for (Map<String, Object> actMap : activities) {
//                            Activity activity = new Activity();
//                            activity.setItineraryDayId(day.getId());
//                            activity.setActivityName((String) actMap.get("name"));
//                            activity.setLocation((String) actMap.get("location"));
//                            String timeStr = (String) actMap.getOrDefault("time", null);
//                            if (timeStr != null) {
//                                activity.setTime(LocalTime.parse(timeStr));
//                            }
//                            activity.setCost(Double.parseDouble(actMap.get("cost").toString()));
//                            activity.setCategory((String) actMap.get("category"));
//                            activityRepo.save(activity);
//                        }
//                    }
//                }
//
//                // Save total trip expense from AI estimated budget
//                Double estimatedBudget = aiResponse.getEstimatedBudget();
//                if (estimatedBudget != null) {
//                    TripExpense totalExpense = new TripExpense();
//                    totalExpense.setTripId(savedTrip.getId());
//                    totalExpense.setCategory("total_ai_estimate");
//                    totalExpense.setAmount(aiResponse.getEstimatedBudget());
//                    totalExpense.setCurrency("USD");
//                    expenseRepo.save(totalExpense);
//                }
//            }
//        } catch (Exception e) {
//            // Log error but don't fail trip creation
//            System.err.println("AI Service call failed: " + e.getMessage());
//        }
//
//        return savedTrip;
//    }
//}