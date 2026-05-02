package com.major.trip_service.controller;

import com.major.trip_service.entity.*;
import com.major.trip_service.feign.UserServiceClient;
import com.major.trip_service.service.TripService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/trips")
//@CrossOrigin(origins = "*")
//@CrossOrigin(originPatterns = "http://localhost:*")

public class TripController {

    private final UserServiceClient userServiceClient;
    private final TripService tripService;

    public TripController(UserServiceClient userServiceClient,
                          TripService tripService) {
        this.userServiceClient = userServiceClient;
        this.tripService = tripService;
    }

    // ================= CREATE TRIP =================
    @PostMapping("/ctrip")
    public ResponseEntity<?> createTrip(@RequestBody Trip trip) {
        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder
                    .getContext()
                    .getAuthentication()
                    .getPrincipal();

            if (!userIdFromToken.equals(trip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("User ID mismatch");
            }

            return ResponseEntity.ok(tripService.createTrip(trip));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authentication failed: " + e.getMessage());
        }
    }

    // ================= UPDATE TRIP =================
    @PutMapping("/{tripId}")
    public ResponseEntity<?> updateTrip(
            @PathVariable UUID tripId,
            @RequestBody Trip updatedTrip) {

        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder
                    .getContext()
                    .getAuthentication()
                    .getPrincipal();

            System.out.println("🔐 UPDATE REQUEST - User ID from token: " + userIdFromToken);
            System.out.println("📝 UPDATE REQUEST - Trip ID: " + tripId);

            Trip existingTrip = tripService.getTrip(tripId);
            if (existingTrip == null) {
                return ResponseEntity.notFound().build();
            }

            if (!userIdFromToken.equals(existingTrip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You don't have permission to update this trip");
            }

            Trip saved = tripService.updateTrip(tripId, updatedTrip);
            return ResponseEntity.ok(saved);

        } catch (Exception e) {
            System.err.println("❌ Update failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to update trip: " + e.getMessage());
        }
    }

    // ================= UPDATE TRIP STATUS =================
    @PatchMapping("/{tripId}/status")
    public ResponseEntity<?> updateTripStatus(
            @PathVariable UUID tripId,
            @RequestParam TripStatus status) {

        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder
                    .getContext()
                    .getAuthentication()
                    .getPrincipal();

            Trip existingTrip = tripService.getTrip(tripId);
            if (existingTrip == null) {
                return ResponseEntity.notFound().build();
            }

            if (!userIdFromToken.equals(existingTrip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You don't have permission to update this trip");
            }

            Trip saved = tripService.updateTripStatus(tripId, status);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to update status: " + e.getMessage());
        }
    }

    // ================= DELETE TRIP =================
    @DeleteMapping("/{tripId}")
    public ResponseEntity<?> deleteTrip(@PathVariable UUID tripId) {

        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder
                    .getContext()
                    .getAuthentication()
                    .getPrincipal();

            Trip existingTrip = tripService.getTrip(tripId);
            if (existingTrip == null) {
                return ResponseEntity.notFound().build();
            }

            if (!userIdFromToken.equals(existingTrip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You don't have permission to delete this trip");
            }

            tripService.deleteTrip(tripId);
            return ResponseEntity.ok().body("Trip deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to delete trip: " + e.getMessage());
        }
    }

    // ================= GET TRIP =================
    @GetMapping("/{tripId}")
    public ResponseEntity<Trip> getTrip(@PathVariable UUID tripId) {
        Trip trip = tripService.getTrip(tripId);
        return (trip != null)
                ? ResponseEntity.ok(trip)
                : ResponseEntity.notFound().build();
    }

    // ================= USER TRIPS — FIXED ✅ =================
    // ================= USER TRIPS — FIXED ✅ =================
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getTripsByUser(@PathVariable UUID userId) {
        try {
            // 1️ Token se puchho — "tu kaun hai?"
            UUID userIdFromToken = (UUID) SecurityContextHolder
                    .getContext()
                    .getAuthentication()
                    .getPrincipal();

            // 2️ Check karo — "jo maang raha hai, woh uska hi hai?"
            if (!userIdFromToken.equals(userId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You can only access your own trips");
            }

            // 3 Sab theek hai toh trips do
            List<Trip> trips = tripService.getTripsByUser(userId);
            return ResponseEntity.ok(trips);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authentication failed: " + e.getMessage());
        }
    }

    // ================= EXTERNAL USER =================
    @GetMapping("/external-user/{userId}")
    public ResponseEntity<?> getExternalUserDetails(@PathVariable UUID userId) {
        return ResponseEntity.ok(userServiceClient.getUserById(userId));
    }

    // ================= ITINERARY =================
    @PostMapping("/itinerary")
    public ResponseEntity<ItineraryDay> addItineraryDay(@RequestBody ItineraryDay day) {
        return ResponseEntity.ok(tripService.addItineraryDay(day));
    }

    @GetMapping("/itinerary/{tripId}")
    public ResponseEntity<List<ItineraryDay>> getItinerary(@PathVariable UUID tripId) {
        return ResponseEntity.ok(tripService.getItinerary(tripId));
    }

    // ================= BATCH ITINERARY =================
    @PostMapping("/itinerary/batch/{tripId}")
    public ResponseEntity<?> addFullItinerary(
            @PathVariable UUID tripId,
            @RequestBody List<ItineraryDay> itinerary) {

        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder
                    .getContext()
                    .getAuthentication()
                    .getPrincipal();

            Trip existingTrip = tripService.getTrip(tripId);
            if (existingTrip == null) {
                return ResponseEntity.notFound().build();
            }

            if (!userIdFromToken.equals(existingTrip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You don't have permission to update this trip");
            }

            List<ItineraryDay> savedItinerary = tripService.addFullItinerary(tripId, itinerary);
            return ResponseEntity.ok(savedItinerary);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to save itinerary: " + e.getMessage());
        }
    }

    // ================= ACTIVITY =================
    @PostMapping("/activity")
    public ResponseEntity<Activity> addActivity(@RequestBody Activity activity) {
        return ResponseEntity.ok(tripService.addActivity(activity));
    }

    @GetMapping("/activity/{dayId}")
    public ResponseEntity<List<Activity>> getActivities(@PathVariable UUID dayId) {
        return ResponseEntity.ok(tripService.getActivities(dayId));
    }

    // ================= EXPENSE =================
    @PostMapping("/expense")
    public ResponseEntity<TripExpense> addExpense(@RequestBody TripExpense expense) {
        return ResponseEntity.ok(tripService.addExpense(expense));
    }

    @GetMapping("/expense/{tripId}")
    public ResponseEntity<List<TripExpense>> getExpenses(@PathVariable UUID tripId) {
        return ResponseEntity.ok(tripService.getExpenses(tripId));
    }

    // ================= AI TRIP =================
    @PostMapping("/ai")
    public ResponseEntity<Trip> createTripWithAI(@RequestBody Trip trip,
                                                 @RequestParam(required = false) List<String> interests) {
        List<String> safeInterests = (interests != null) ? interests : List.of();
        return ResponseEntity.ok(tripService.createTripWithAI(trip, safeInterests));
    }
}








//package com.major.trip_service.controller;
//
//import com.major.trip_service.entity.*;
//import com.major.trip_service.feign.UserServiceClient;
//import com.major.trip_service.service.TripService;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//import java.util.UUID;
//
//@RestController
//@RequestMapping("/api/trips")
//@CrossOrigin(origins = "*")
//public class TripController {
//
//    private final UserServiceClient userServiceClient;
//    private final TripService tripService;
//
//    public TripController(UserServiceClient userServiceClient,
//                          TripService tripService) {
//        this.userServiceClient = userServiceClient;
//        this.tripService = tripService;
//    }
//
//    // ================= CREATE TRIP =================
//    @PostMapping("/ctrip")
//    public ResponseEntity<?> createTrip(@RequestBody Trip trip) {
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            if (!userIdFromToken.equals(trip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("User ID mismatch");
//            }
//
//            return ResponseEntity.ok(tripService.createTrip(trip));
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
//                    .body("Authentication failed: " + e.getMessage());
//        }
//    }
//    @PutMapping("/{tripId}")
//    public ResponseEntity<?> updateTrip(
//            @PathVariable UUID tripId,
//            @RequestBody Trip updatedTrip) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            System.out.println("🔐 UPDATE REQUEST - User ID from token: " + userIdFromToken);
//            System.out.println("📝 UPDATE REQUEST - Trip ID: " + tripId);
//            System.out.println("📦 UPDATE REQUEST - Received data: " + updatedTrip);
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                System.out.println("❌ Trip not found!");
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                System.out.println("❌ User ID mismatch! Token: " + userIdFromToken + ", Trip owner: " + existingTrip.getUserId());
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to update this trip");
//            }
//
//            Trip saved = tripService.updateTrip(tripId, updatedTrip);
//            System.out.println("✅ UPDATE SUCCESSFUL - Saved trip: " + saved);
//            return ResponseEntity.ok(saved);
//
//        } catch (Exception e) {
//            System.err.println("❌ Update failed: " + e.getMessage());
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to update trip: " + e.getMessage());
//        }
//    }
//    // ================= UPDATE TRIP =================
////    @PutMapping("/{tripId}")
////    public ResponseEntity<?> updateTrip(
////            @PathVariable UUID tripId,
////            @RequestBody Trip updatedTrip) {
////
////        try {
////            UUID userIdFromToken = (UUID) SecurityContextHolder
////                    .getContext()
////                    .getAuthentication()
////                    .getPrincipal();
////
////            System.out.println("🔐 User ID from token: " + userIdFromToken);
////            System.out.println("📝 Updating trip ID: " + tripId);
////            System.out.println("📦 Received update data: " + updatedTrip);
////
////            Trip existingTrip = tripService.getTrip(tripId);
////            if (existingTrip == null) {
////                System.out.println("❌ Trip not found!");
////                return ResponseEntity.notFound().build();
////            }
////
////            if (!userIdFromToken.equals(existingTrip.getUserId())) {
////                System.out.println("❌ User ID mismatch! Token: " + userIdFromToken + ", Trip owner: " + existingTrip.getUserId());
////                return ResponseEntity.status(HttpStatus.FORBIDDEN)
////                        .body("You don't have permission to update this trip");
////            }
////
////            Trip saved = tripService.updateTrip(tripId, updatedTrip);
////            System.out.println("✅ Trip updated successfully: " + saved);
////            return ResponseEntity.ok(saved);
////
////        } catch (Exception e) {
////            System.err.println("❌ Update failed: " + e.getMessage());
////            e.printStackTrace();
////            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
////                    .body("Failed to update trip: " + e.getMessage());
////        }
////    }
//    // ================= UPDATE TRIP =================
////    @PutMapping("/{tripId}")
////    public ResponseEntity<?> updateTrip(
////            @PathVariable UUID tripId,
////            @RequestBody Trip updatedTrip) {
////
////        try {
////            UUID userIdFromToken = (UUID) SecurityContextHolder
////                    .getContext()
////                    .getAuthentication()
////                    .getPrincipal();
////
////            Trip existingTrip = tripService.getTrip(tripId);
////            if (existingTrip == null) {
////                return ResponseEntity.notFound().build();
////            }
////
////            if (!userIdFromToken.equals(existingTrip.getUserId())) {
////                return ResponseEntity.status(HttpStatus.FORBIDDEN)
////                        .body("You don't have permission to update this trip");
////            }
////
////            Trip saved = tripService.updateTrip(tripId, updatedTrip);
////            return ResponseEntity.ok(saved);
////
////        } catch (Exception e) {
////            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
////                    .body("Failed to update trip: " + e.getMessage());
////        }
////    }
//
//    // ================= UPDATE TRIP STATUS =================
//    @PatchMapping("/{tripId}/status")
//    public ResponseEntity<?> updateTripStatus(
//            @PathVariable UUID tripId,
//            @RequestParam TripStatus status) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to update this trip");
//            }
//
//            Trip saved = tripService.updateTripStatus(tripId, status);
//            return ResponseEntity.ok(saved);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to update status: " + e.getMessage());
//        }
//    }
//
//    // ================= DELETE TRIP =================
//    @DeleteMapping("/{tripId}")
//    public ResponseEntity<?> deleteTrip(@PathVariable UUID tripId) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to delete this trip");
//            }
//
//            tripService.deleteTrip(tripId);
//            return ResponseEntity.ok().body("Trip deleted successfully");
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to delete trip: " + e.getMessage());
//        }
//    }
//
//    // ================= GET TRIP =================
//    @GetMapping("/{tripId}")
//    public ResponseEntity<Trip> getTrip(@PathVariable UUID tripId) {
//        Trip trip = tripService.getTrip(tripId);
//        return (trip != null)
//                ? ResponseEntity.ok(trip)
//                : ResponseEntity.notFound().build();
//    }
//
//    // ================= USER TRIPS =================
//    @GetMapping("/user/{userId}")
//    public ResponseEntity<List<Trip>> getTripsByUser(@PathVariable UUID userId) {
//        return ResponseEntity.ok(tripService.getTripsByUser(userId));
//    }
//
//    // ================= EXTERNAL USER =================
//    @GetMapping("/external-user/{userId}")
//    public ResponseEntity<?> getExternalUserDetails(@PathVariable UUID userId) {
//        return ResponseEntity.ok(userServiceClient.getUserById(userId));
//    }
//
//    // ================= ITINERARY =================
//    @PostMapping("/itinerary")
//    public ResponseEntity<ItineraryDay> addItineraryDay(@RequestBody ItineraryDay day) {
//        return ResponseEntity.ok(tripService.addItineraryDay(day));
//    }
//
//    @GetMapping("/itinerary/{tripId}")
//    public ResponseEntity<List<ItineraryDay>> getItinerary(@PathVariable UUID tripId) {
//        return ResponseEntity.ok(tripService.getItinerary(tripId));
//    }
//
//    // ================= BATCH ITINERARY =================
//    @PostMapping("/itinerary/batch/{tripId}")
//    public ResponseEntity<?> addFullItinerary(
//            @PathVariable UUID tripId,
//            @RequestBody List<ItineraryDay> itinerary) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to update this trip");
//            }
//
//            List<ItineraryDay> savedItinerary = tripService.addFullItinerary(tripId, itinerary);
//            return ResponseEntity.ok(savedItinerary);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to save itinerary: " + e.getMessage());
//        }
//    }
//
//    // ================= ACTIVITY =================
//    @PostMapping("/activity")
//    public ResponseEntity<Activity> addActivity(@RequestBody Activity activity) {
//        return ResponseEntity.ok(tripService.addActivity(activity));
//    }
//
//    @GetMapping("/activity/{dayId}")
//    public ResponseEntity<List<Activity>> getActivities(@PathVariable UUID dayId) {
//        return ResponseEntity.ok(tripService.getActivities(dayId));
//    }
//
//    // ================= EXPENSE =================
//    @PostMapping("/expense")
//    public ResponseEntity<TripExpense> addExpense(@RequestBody TripExpense expense) {
//        return ResponseEntity.ok(tripService.addExpense(expense));
//    }
//
//    @GetMapping("/expense/{tripId}")
//    public ResponseEntity<List<TripExpense>> getExpenses(@PathVariable UUID tripId) {
//        return ResponseEntity.ok(tripService.getExpenses(tripId));
//    }
//
//    // ================= AI TRIP =================
//    @PostMapping("/ai")
//    public ResponseEntity<Trip> createTripWithAI(@RequestBody Trip trip,
//                                                 @RequestParam(required = false) List<String> interests) {
//        List<String> safeInterests = (interests != null) ? interests : List.of();
//        return ResponseEntity.ok(tripService.createTripWithAI(trip, safeInterests));
//    }
//}

//package com.major.trip_service.controller;
//
//import com.major.trip_service.entity.*;
//import com.major.trip_service.feign.UserServiceClient;
//import com.major.trip_service.service.TripService;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//import java.util.UUID;
//
//@RestController
//@RequestMapping("/api/trips")
//@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"}, allowCredentials = "true")
//public class TripController {
//
//    private final UserServiceClient userServiceClient;
//    private final TripService tripService;
//
//    public TripController(UserServiceClient userServiceClient, TripService tripService) {
//        this.userServiceClient = userServiceClient;
//        this.tripService = tripService;
//    }
//
//    // ================= CREATE TRIP =================
//    @PostMapping("/ctrip")
//    public ResponseEntity<?> createTrip(@RequestBody Trip trip) {
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
//
//            if (!userIdFromToken.equals(trip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("User ID mismatch");
//            }
//
//            // Force currency to INR for now
//            trip.setCurrency("INR");
//
//            return ResponseEntity.ok(tripService.createTrip(trip));
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authentication failed: " + e.getMessage());
//        }
//    }
//
//    // ================= UPDATE TRIP =================
//    @PutMapping("/{tripId}")
//    public ResponseEntity<?> updateTrip(@PathVariable UUID tripId, @RequestBody Trip updatedTrip) {
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            // Authorization: Ensure the logged-in user owns the trip
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied");
//            }
//
//            // Force currency to INR
//            updatedTrip.setCurrency("INR");
//
//            // The service handles dynamic field mapping (no more hardcoded if-statements)
//            Trip saved = tripService.updateTrip(tripId, updatedTrip);
//            return ResponseEntity.ok(saved);
//
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Update failed: " + e.getMessage());
//        }
//    }
//
//    // ================= UPDATE TRIP STATUS =================
//    @PatchMapping("/{tripId}/status")
//    public ResponseEntity<?> updateTripStatus(@PathVariable UUID tripId, @RequestParam TripStatus status) {
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) return ResponseEntity.notFound().build();
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied");
//            }
//
//            Trip saved = tripService.updateTripStatus(tripId, status);
//            return ResponseEntity.ok(saved);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Status update failed");
//        }
//    }
//
//    // ================= DELETE TRIP =================
//    @DeleteMapping("/{tripId}")
//    public ResponseEntity<?> deleteTrip(@PathVariable UUID tripId) {
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) return ResponseEntity.notFound().build();
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied");
//            }
//
//            tripService.deleteTrip(tripId);
//            return ResponseEntity.ok().body("Trip deleted successfully");
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Delete failed");
//        }
//    }
//
//    // ================= GET METHODS =================
//    @GetMapping("/{tripId}")
//    public ResponseEntity<Trip> getTrip(@PathVariable UUID tripId) {
//        Trip trip = tripService.getTrip(tripId);
//        return (trip != null) ? ResponseEntity.ok(trip) : ResponseEntity.notFound().build();
//    }
//
//    @GetMapping("/user/{userId}")
//    public ResponseEntity<List<Trip>> getTripsByUser(@PathVariable UUID userId) {
//        return ResponseEntity.ok(tripService.getTripsByUser(userId));
//    }
//
//    @GetMapping("/external-user/{userId}")
//    public ResponseEntity<?> getExternalUserDetails(@PathVariable UUID userId) {
//        return ResponseEntity.ok(userServiceClient.getUserById(userId));
//    }
//
//    // ================= ITINERARY & ACTIVITIES =================
//    @PostMapping("/itinerary")
//    public ResponseEntity<ItineraryDay> addItineraryDay(@RequestBody ItineraryDay day) {
//        return ResponseEntity.ok(tripService.addItineraryDay(day));
//    }
//
//    @GetMapping("/itinerary/{tripId}")
//    public ResponseEntity<List<ItineraryDay>> getItinerary(@PathVariable UUID tripId) {
//        return ResponseEntity.ok(tripService.getItinerary(tripId));
//    }
//
//    @PostMapping("/activity")
//    public ResponseEntity<Activity> addActivity(@RequestBody Activity activity) {
//        return ResponseEntity.ok(tripService.addActivity(activity));
//    }
//
//    @GetMapping("/activity/{dayId}")
//    public ResponseEntity<List<Activity>> getActivities(@PathVariable UUID dayId) {
//        return ResponseEntity.ok(tripService.getActivities(dayId));
//    }
//
//    // ================= EXPENSE =================
//    @PostMapping("/expense")
//    public ResponseEntity<TripExpense> addExpense(@RequestBody TripExpense expense) {
//        expense.setCurrency("INR"); // Force INR
//        return ResponseEntity.ok(tripService.addExpense(expense));
//    }
//
//    @GetMapping("/expense/{tripId}")
//    public ResponseEntity<List<TripExpense>> getExpenses(@PathVariable UUID tripId) {
//        return ResponseEntity.ok(tripService.getExpenses(tripId));
//    }
//
//    // ================= AI TRIP =================
//    @PostMapping("/ai")
//    public ResponseEntity<Trip> createTripWithAI(@RequestBody Trip trip, @RequestParam(required = false) List<String> interests) {
//        trip.setCurrency("INR"); // Force INR
//        return ResponseEntity.ok(tripService.createTripWithAI(trip, (interests != null ? interests : List.of())));
//    }
//
//    // ================= BATCH ITINERARY =================
//    @PostMapping("/itinerary/batch/{tripId}")
//    public ResponseEntity<?> addFullItinerary(@PathVariable UUID tripId, @RequestBody List<ItineraryDay> itinerary) {
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) return ResponseEntity.notFound().build();
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied");
//            }
//
//            return ResponseEntity.ok(tripService.addFullItinerary(tripId, itinerary));
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Batch itinerary failed");
//        }
//    }
//}



// hardcoded free code
/*

BeanUtils.copyProperties(updatedTrip, existingTrip, getNullPropertyNames(updatedTrip));
BeanUtils is a smart tool that looks at your Trip object and says: "Okay, I'll find every field that matches and copy it automatically." This is why the code is shorter—the library is doing the heavy lifting for you.
package com.major.trip_service.controller;

import com.major.trip_service.entity.*;
import com.major.trip_service.feign.UserServiceClient;
import com.major.trip_service.service.TripService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/trips")
@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"}, allowCredentials = "true")
public class TripController {

    private final UserServiceClient userServiceClient;
    private final TripService tripService;

    public TripController(UserServiceClient userServiceClient, TripService tripService) {
        this.userServiceClient = userServiceClient;
        this.tripService = tripService;
    }

    // ================= CREATE TRIP =================
    @PostMapping("/ctrip")
    public ResponseEntity<?> createTrip(@RequestBody Trip trip) {
        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

            if (!userIdFromToken.equals(trip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("User ID mismatch");
            }

            return ResponseEntity.ok(tripService.createTrip(trip));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authentication failed: " + e.getMessage());
        }
    }

    // ================= UPDATE TRIP =================
    @PutMapping("/{tripId}")
    public ResponseEntity<?> updateTrip(@PathVariable UUID tripId, @RequestBody Trip updatedTrip) {
        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

            Trip existingTrip = tripService.getTrip(tripId);
            if (existingTrip == null) {
                return ResponseEntity.notFound().build();
            }

            // Authorization check
            if (!userIdFromToken.equals(existingTrip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You don't have permission to update this trip");
            }

            // The service now handles dynamic field mapping (No more long list of if-statements here!)
            Trip saved = tripService.updateTrip(tripId, updatedTrip);
            return ResponseEntity.ok(saved);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to update trip: " + e.getMessage());
        }
    }

    // ================= UPDATE TRIP STATUS =================
    @PatchMapping("/{tripId}/status")
    public ResponseEntity<?> updateTripStatus(@PathVariable UUID tripId, @RequestParam TripStatus status) {
        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

            Trip existingTrip = tripService.getTrip(tripId);
            if (existingTrip == null) {
                return ResponseEntity.notFound().build();
            }

            if (!userIdFromToken.equals(existingTrip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Permission denied");
            }

            // Using the specialized status update method
            Trip saved = tripService.updateTripStatus(tripId, status);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to update status");
        }
    }

    // ================= DELETE TRIP =================
    @DeleteMapping("/{tripId}")
    public ResponseEntity<?> deleteTrip(@PathVariable UUID tripId) {
        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

            Trip existingTrip = tripService.getTrip(tripId);
            if (existingTrip == null) {
                return ResponseEntity.notFound().build();
            }

            if (!userIdFromToken.equals(existingTrip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Permission denied");
            }

            tripService.deleteTrip(tripId);
            return ResponseEntity.ok().body("Trip deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Delete failed");
        }
    }

    // ================= GET METHODS =================
    @GetMapping("/{tripId}")
    public ResponseEntity<Trip> getTrip(@PathVariable UUID tripId) {
        Trip trip = tripService.getTrip(tripId);
        return (trip != null) ? ResponseEntity.ok(trip) : ResponseEntity.notFound().build();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Trip>> getTripsByUser(@PathVariable UUID userId) {
        return ResponseEntity.ok(tripService.getTripsByUser(userId));
    }

    @GetMapping("/external-user/{userId}")
    public ResponseEntity<?> getExternalUserDetails(@PathVariable UUID userId) {
        return ResponseEntity.ok(userServiceClient.getUserById(userId));
    }

    // ================= ITINERARY & ACTIVITIES =================
    @PostMapping("/itinerary")
    public ResponseEntity<ItineraryDay> addItineraryDay(@RequestBody ItineraryDay day) {
        return ResponseEntity.ok(tripService.addItineraryDay(day));
    }

    @GetMapping("/itinerary/{tripId}")
    public ResponseEntity<List<ItineraryDay>> getItinerary(@PathVariable UUID tripId) {
        return ResponseEntity.ok(tripService.getItinerary(tripId));
    }

    @PostMapping("/activity")
    public ResponseEntity<Activity> addActivity(@RequestBody Activity activity) {
        return ResponseEntity.ok(tripService.addActivity(activity));
    }

    @GetMapping("/activity/{dayId}")
    public ResponseEntity<List<Activity>> getActivities(@PathVariable UUID dayId) {
        return ResponseEntity.ok(tripService.getActivities(dayId));
    }

    // ================= EXPENSE =================
    @PostMapping("/expense")
    public ResponseEntity<TripExpense> addExpense(@RequestBody TripExpense expense) {
        return ResponseEntity.ok(tripService.addExpense(expense));
    }

    @GetMapping("/expense/{tripId}")
    public ResponseEntity<List<TripExpense>> getExpenses(@PathVariable UUID tripId) {
        return ResponseEntity.ok(tripService.getExpenses(tripId));
    }

    // ================= AI TRIP =================
    @PostMapping("/ai")
    public ResponseEntity<Trip> createTripWithAI(@RequestBody Trip trip, @RequestParam(required = false) List<String> interests) {
        return ResponseEntity.ok(tripService.createTripWithAI(trip, (interests != null ? interests : List.of())));
    }

    // ================= BATCH ITINERARY =================
    @PostMapping("/itinerary/batch/{tripId}")
    public ResponseEntity<?> addFullItinerary(@PathVariable UUID tripId, @RequestBody List<ItineraryDay> itinerary) {
        try {
            UUID userIdFromToken = (UUID) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

            Trip existingTrip = tripService.getTrip(tripId);
            if (existingTrip == null) return ResponseEntity.notFound().build();

            if (!userIdFromToken.equals(existingTrip.getUserId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Permission denied");
            }

            return ResponseEntity.ok(tripService.addFullItinerary(tripId, itinerary));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Save failed");
        }
    }
}
 */





//package com.major.trip_service.controller;
//
//import com.major.trip_service.entity.*;
//import com.major.trip_service.feign.UserServiceClient;
//import com.major.trip_service.service.TripService;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//import java.util.UUID;
//
//@RestController
//@RequestMapping("/api/trips")
//@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"}, allowCredentials = "true")
//public class TripController {
//
//    private final UserServiceClient userServiceClient;
//    private final TripService tripService;
//
//    public TripController(UserServiceClient userServiceClient,
//                          TripService tripService) {
//        this.userServiceClient = userServiceClient;
//        this.tripService = tripService;
//    }
//
//    // ================= CREATE TRIP =================
//    @PostMapping("/ctrip")
//    public ResponseEntity<?> createTrip(@RequestBody Trip trip) {
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            if (!userIdFromToken.equals(trip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("User ID mismatch");
//            }
//
//            return ResponseEntity.ok(tripService.createTrip(trip));
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
//                    .body("Authentication failed: " + e.getMessage());
//        }
//    }
//
//    // ================= UPDATE TRIP - FIXED =================
//    @PutMapping("/{tripId}")
//    public ResponseEntity<?> updateTrip(
//            @PathVariable UUID tripId,
//            @RequestBody Trip updatedTrip) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            // Check authorization
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to update this trip");
//            }
//
//            // FIXED: Update ALL fields including startingPoint
//            if (updatedTrip.getStartingPoint() != null) {
//                existingTrip.setStartingPoint(updatedTrip.getStartingPoint());
//            }
//            if (updatedTrip.getDestination() != null) {
//                existingTrip.setDestination(updatedTrip.getDestination());
//            }
//            if (updatedTrip.getStartDate() != null) {
//                existingTrip.setStartDate(updatedTrip.getStartDate());
//            }
//            if (updatedTrip.getEndDate() != null) {
//                existingTrip.setEndDate(updatedTrip.getEndDate());
//            }
//            if (updatedTrip.getBudget() != null) {
//                existingTrip.setBudget(updatedTrip.getBudget());
//            }
//            if (updatedTrip.getStatus() != null) {
//                existingTrip.setStatus(updatedTrip.getStatus());
//            }
//            if (updatedTrip.getDescription() != null) {
//                existingTrip.setDescription(updatedTrip.getDescription());
//            }
//
//            // Update the timestamp
//            existingTrip.setUpdatedAt(java.time.LocalDate.now());
//
//            // Save to database
//            Trip saved = tripService.updateTrip(existingTrip);
//            return ResponseEntity.ok(saved);
//
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to update trip: " + e.getMessage());
//        }
//    }
//
//    // ================= UPDATE TRIP STATUS =================
//    @PatchMapping("/{tripId}/status")
//    public ResponseEntity<?> updateTripStatus(
//            @PathVariable UUID tripId,
//            @RequestParam TripStatus status) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to update this trip");
//            }
//
//            existingTrip.setStatus(status);
//            existingTrip.setUpdatedAt(java.time.LocalDate.now());
//            Trip saved = tripService.updateTrip(existingTrip);
//            return ResponseEntity.ok(saved);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to update status: " + e.getMessage());
//        }
//    }
//
//    // ================= DELETE TRIP =================
//    @DeleteMapping("/{tripId}")
//    public ResponseEntity<?> deleteTrip(@PathVariable UUID tripId) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to delete this trip");
//            }
//
//            tripService.deleteTrip(tripId);
//            return ResponseEntity.ok().body("Trip deleted successfully");
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to delete trip: " + e.getMessage());
//        }
//    }
//
//    // ================= GET TRIP =================
//    @GetMapping("/{tripId}")
//    public ResponseEntity<Trip> getTrip(@PathVariable UUID tripId) {
//        Trip trip = tripService.getTrip(tripId);
//        return (trip != null)
//                ? ResponseEntity.ok(trip)
//                : ResponseEntity.notFound().build();
//    }
//
//    // ================= USER TRIPS =================
//    @GetMapping("/user/{userId}")
//    public ResponseEntity<List<Trip>> getTripsByUser(@PathVariable UUID userId) {
//        return ResponseEntity.ok(tripService.getTripsByUser(userId));
//    }
//
//    // ================= EXTERNAL USER =================
//    @GetMapping("/external-user/{userId}")
//    public ResponseEntity<?> getExternalUserDetails(@PathVariable UUID userId) {
//        return ResponseEntity.ok(userServiceClient.getUserById(userId));
//    }
//
//    // ================= ITINERARY =================
//    @PostMapping("/itinerary")
//    public ResponseEntity<ItineraryDay> addItineraryDay(@RequestBody ItineraryDay day) {
//        return ResponseEntity.ok(tripService.addItineraryDay(day));
//    }
//
//    @GetMapping("/itinerary/{tripId}")
//    public ResponseEntity<List<ItineraryDay>> getItinerary(@PathVariable UUID tripId) {
//        return ResponseEntity.ok(tripService.getItinerary(tripId));
//    }
//
//    // ================= ACTIVITY =================
//    @PostMapping("/activity")
//    public ResponseEntity<Activity> addActivity(@RequestBody Activity activity) {
//        return ResponseEntity.ok(tripService.addActivity(activity));
//    }
//
//    @GetMapping("/activity/{dayId}")
//    public ResponseEntity<List<Activity>> getActivities(@PathVariable UUID dayId) {
//        return ResponseEntity.ok(tripService.getActivities(dayId));
//    }
//
//    // ================= EXPENSE =================
//    @PostMapping("/expense")
//    public ResponseEntity<TripExpense> addExpense(@RequestBody TripExpense expense) {
//        return ResponseEntity.ok(tripService.addExpense(expense));
//    }
//
//    @GetMapping("/expense/{tripId}")
//    public ResponseEntity<List<TripExpense>> getExpenses(@PathVariable UUID tripId) {
//        return ResponseEntity.ok(tripService.getExpenses(tripId));
//    }
//
//    // ================= AI TRIP =================
//    @PostMapping("/ai")
//    public ResponseEntity<Trip> createTripWithAI(@RequestBody Trip trip,
//                                                 @RequestParam(required = false) List<String> interests) {
//        List<String> safeInterests = (interests != null) ? interests : List.of();
//        return ResponseEntity.ok(tripService.createTripWithAI(trip, safeInterests));
//    }
//
//    // ================= BATCH ITINERARY =================
//    @PostMapping("/itinerary/batch/{tripId}")
//    public ResponseEntity<?> addFullItinerary(
//            @PathVariable UUID tripId,
//            @RequestBody List<ItineraryDay> itinerary) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to update this trip");
//            }
//
//            List<ItineraryDay> savedItinerary = tripService.addFullItinerary(tripId, itinerary);
//            return ResponseEntity.ok(savedItinerary);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to save itinerary: " + e.getMessage());
//        }
//    }
//}




//package com.major.trip_service.controller;
//
//import com.major.trip_service.entity.*;
//import com.major.trip_service.feign.UserServiceClient;
//import com.major.trip_service.service.TripService;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//import java.util.UUID;
//
//@RestController
//@RequestMapping("/api/trips")
//@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"}, allowCredentials = "true")
////@CrossOrigin(origins = "*")
//public class TripController {
//
//    private final UserServiceClient userServiceClient;
//    private final TripService tripService;
//
//    public TripController(UserServiceClient userServiceClient,
//                          TripService tripService) {
//        this.userServiceClient = userServiceClient;
//        this.tripService = tripService;
//    }
//
//    // ================= CREATE TRIP =================
//    @PostMapping("/ctrip")
//    public ResponseEntity<?> createTrip(@RequestBody Trip trip) {
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            if (!userIdFromToken.equals(trip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("User ID mismatch");
//            }
//
//            return ResponseEntity.ok(tripService.createTrip(trip));
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
//                    .body("Authentication failed: " + e.getMessage());
//        }
//    }
//
//    // ================= UPDATE TRIP =================
//    @PutMapping("/{tripId}")
//    public ResponseEntity<?> updateTrip(
//            @PathVariable UUID tripId,
//            @RequestBody Trip updatedTrip) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            // Check authorization
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to update this trip");
//            }
//
//            // Update fields
//            if (updatedTrip.getDestination() != null) {
//                existingTrip.setDestination(updatedTrip.getDestination());
//            }
//            if (updatedTrip.getStartDate() != null) {
//                existingTrip.setStartDate(updatedTrip.getStartDate());
//            }
//            if (updatedTrip.getEndDate() != null) {
//                existingTrip.setEndDate(updatedTrip.getEndDate());
//            }
//            if (updatedTrip.getBudget() != null) {
//                existingTrip.setBudget(updatedTrip.getBudget());
//            }
//            if (updatedTrip.getStatus() != null) {
//                existingTrip.setStatus(updatedTrip.getStatus());
//            }
//            if (updatedTrip.getDescription() != null) {
//                existingTrip.setDescription(updatedTrip.getDescription());
//            }
//
//            Trip saved = tripService.updateTrip(existingTrip);
//            return ResponseEntity.ok(saved);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to update trip: " + e.getMessage());
//        }
//    }
//
//    // ================= UPDATE TRIP STATUS =================
//    @PatchMapping("/{tripId}/status")
//    public ResponseEntity<?> updateTripStatus(
//            @PathVariable UUID tripId,
//            @RequestParam TripStatus status) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to update this trip");
//            }
//
//            existingTrip.setStatus(status);
//            Trip saved = tripService.updateTrip(existingTrip);
//            return ResponseEntity.ok(saved);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to update status: " + e.getMessage());
//        }
//    }
//
//    // ================= DELETE TRIP =================
//    @DeleteMapping("/{tripId}")
//    public ResponseEntity<?> deleteTrip(@PathVariable UUID tripId) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to delete this trip");
//            }
//
//            tripService.deleteTrip(tripId);
//            return ResponseEntity.ok().body("Trip deleted successfully");
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to delete trip: " + e.getMessage());
//        }
//    }
//
//    // ================= GET TRIP =================
//    @GetMapping("/{tripId}")
//    public ResponseEntity<Trip> getTrip(@PathVariable UUID tripId) {
//        Trip trip = tripService.getTrip(tripId);
//        return (trip != null)
//                ? ResponseEntity.ok(trip)
//                : ResponseEntity.notFound().build();
//    }
//
//    // ================= USER TRIPS =================
//    @GetMapping("/user/{userId}")
//    public ResponseEntity<List<Trip>> getTripsByUser(@PathVariable UUID userId) {
//        return ResponseEntity.ok(tripService.getTripsByUser(userId));
//    }
//
//    // ================= EXTERNAL USER =================
//    @GetMapping("/external-user/{userId}")
//    public ResponseEntity<?> getExternalUserDetails(@PathVariable UUID userId) {
//        return ResponseEntity.ok(userServiceClient.getUserById(userId));
//    }
//
//    // ================= ITINERARY =================
//    @PostMapping("/itinerary")
//    public ResponseEntity<ItineraryDay> addItineraryDay(@RequestBody ItineraryDay day) {
//        return ResponseEntity.ok(tripService.addItineraryDay(day));
//    }
//
//    @GetMapping("/itinerary/{tripId}")
//    public ResponseEntity<List<ItineraryDay>> getItinerary(@PathVariable UUID tripId) {
//        return ResponseEntity.ok(tripService.getItinerary(tripId));
//    }
//
//    // ================= ACTIVITY =================
//    @PostMapping("/activity")
//    public ResponseEntity<Activity> addActivity(@RequestBody Activity activity) {
//        return ResponseEntity.ok(tripService.addActivity(activity));
//    }
//
//    @GetMapping("/activity/{dayId}")
//    public ResponseEntity<List<Activity>> getActivities(@PathVariable UUID dayId) {
//        return ResponseEntity.ok(tripService.getActivities(dayId));
//    }
//
//    // ================= EXPENSE =================
//    @PostMapping("/expense")
//    public ResponseEntity<TripExpense> addExpense(@RequestBody TripExpense expense) {
//        return ResponseEntity.ok(tripService.addExpense(expense));
//    }
//
//    @GetMapping("/expense/{tripId}")
//    public ResponseEntity<List<TripExpense>> getExpenses(@PathVariable UUID tripId) {
//        return ResponseEntity.ok(tripService.getExpenses(tripId));
//    }
//
//    // ================= AI TRIP =================
//    @PostMapping("/ai")
//    public ResponseEntity<Trip> createTripWithAI(@RequestBody Trip trip,
//                                                 @RequestParam(required = false) List<String> interests) {
//        List<String> safeInterests = (interests != null) ? interests : List.of();
//        return ResponseEntity.ok(tripService.createTripWithAI(trip, safeInterests));
//    }
//
//    // ================= BATCH ITINERARY =================
//    @PostMapping("/itinerary/batch/{tripId}")
//    public ResponseEntity<?> addFullItinerary(
//            @PathVariable UUID tripId,
//            @RequestBody List<ItineraryDay> itinerary) {
//
//        try {
//            UUID userIdFromToken = (UUID) SecurityContextHolder
//                    .getContext()
//                    .getAuthentication()
//                    .getPrincipal();
//
//            Trip existingTrip = tripService.getTrip(tripId);
//            if (existingTrip == null) {
//                return ResponseEntity.notFound().build();
//            }
//
//            if (!userIdFromToken.equals(existingTrip.getUserId())) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("You don't have permission to update this trip");
//            }
//
//            List<ItineraryDay> savedItinerary = tripService.addFullItinerary(tripId, itinerary);
//            return ResponseEntity.ok(savedItinerary);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to save itinerary: " + e.getMessage());
//        }
//    }
//}