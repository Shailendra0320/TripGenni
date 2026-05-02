package com.major.trip_service.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "trips")
public class Trip {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID userId;

    @Column(name = "starting_point", nullable = true)  // Make sure column exists
    private String startingPoint;

    @Column(nullable = false)
    private String destination;

    private LocalDate startDate;

    private LocalDate endDate;

    private Double budget;

    @Enumerated(EnumType.STRING)
    private TripStatus status;

    @Column(length = 1000)
    private String description;

    private LocalDate createdAt;

    private LocalDate updatedAt;

    // Optional fields
    private Double distance;
    private String estimatedTravelTime;

    // Constructors
    public Trip() {
        this.createdAt = LocalDate.now();
        this.updatedAt = LocalDate.now();
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public String getStartingPoint() {
        return startingPoint;
    }

    public void setStartingPoint(String startingPoint) {
        this.startingPoint = startingPoint;
    }

    public String getDestination() {
        return destination;
    }

    public void setDestination(String destination) {
        this.destination = destination;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public Double getBudget() {
        return budget;
    }

    public void setBudget(Double budget) {
        this.budget = budget;
    }

    public TripStatus getStatus() {
        return status;
    }

    public void setStatus(TripStatus status) {
        this.status = status;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDate createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDate getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDate updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Double getDistance() {
        return distance;
    }

    public void setDistance(Double distance) {
        this.distance = distance;
    }

    public String getEstimatedTravelTime() {
        return estimatedTravelTime;
    }

    public void setEstimatedTravelTime(String estimatedTravelTime) {
        this.estimatedTravelTime = estimatedTravelTime;
    }
}




//package com.major.trip_service.entity;
//
//import jakarta.persistence.*;
//import java.time.LocalDate;
//import java.util.UUID;
//
//@Entity
//@Table(name = "trips")
//public class Trip {
//
//    @Id
//    @GeneratedValue(strategy = GenerationType.UUID)
//    private UUID id;
//
//    private UUID userId;
//
//    @Column(nullable = false)
//    private String startingPoint;
//
//    @Column(nullable = false)
//    private String destination;
//
//    private LocalDate startDate;
//
//    private LocalDate endDate;
//
//    private Double budget;
//
//    // Currency field with default INR
//    @Column(length = 10)
//    private String currency = "INR";
//
//    @Enumerated(EnumType.STRING)
//    private TripStatus status;
//
//    @Column(length = 1000)
//    private String description;
//
//    private LocalDate createdAt;
//
//    private LocalDate updatedAt;
//
//    private Double distance;
//
//    private String estimatedTravelTime;
//
//    // Constructors
//    public Trip() {
//        this.createdAt = LocalDate.now();
//        this.updatedAt = LocalDate.now();
//        this.currency = "INR";
//    }
//
//    // Getters and Setters
//    public UUID getId() {
//        return id;
//    }
//
//    public void setId(UUID id) {
//        this.id = id;
//    }
//
//    public UUID getUserId() {
//        return userId;
//    }
//
//    public void setUserId(UUID userId) {
//        this.userId = userId;
//    }
//
//    public String getStartingPoint() {
//        return startingPoint;
//    }
//
//    public void setStartingPoint(String startingPoint) {
//        this.startingPoint = startingPoint;
//    }
//
//    public String getDestination() {
//        return destination;
//    }
//
//    public void setDestination(String destination) {
//        this.destination = destination;
//    }
//
//    public LocalDate getStartDate() {
//        return startDate;
//    }
//
//    public void setStartDate(LocalDate startDate) {
//        this.startDate = startDate;
//    }
//
//    public LocalDate getEndDate() {
//        return endDate;
//    }
//
//    public void setEndDate(LocalDate endDate) {
//        this.endDate = endDate;
//    }
//
//    public Double getBudget() {
//        return budget;
//    }
//
//    public void setBudget(Double budget) {
//        this.budget = budget;
//    }
//
//    // Fixed: Allow setting currency but default to INR
//    public String getCurrency() {
//        return currency;
//    }
//
//    public void setCurrency(String currency) {
//        // Always use INR for this application
//        this.currency = "INR";
//    }
//
//    public TripStatus getStatus() {
//        return status;
//    }
//
//    public void setStatus(TripStatus status) {
//        this.status = status;
//    }
//
//    public String getDescription() {
//        return description;
//    }
//
//    public void setDescription(String description) {
//        this.description = description;
//    }
//
//    public LocalDate getCreatedAt() {
//        return createdAt;
//    }
//
//    public void setCreatedAt(LocalDate createdAt) {
//        this.createdAt = createdAt;
//    }
//
//    public LocalDate getUpdatedAt() {
//        return updatedAt;
//    }
//
//    public void setUpdatedAt(LocalDate updatedAt) {
//        this.updatedAt = updatedAt;
//    }
//
//    public Double getDistance() {
//        return distance;
//    }
//
//    public void setDistance(Double distance) {
//        this.distance = distance;
//    }
//
//    public String getEstimatedTravelTime() {
//        return estimatedTravelTime;
//    }
//
//    public void setEstimatedTravelTime(String estimatedTravelTime) {
//        this.estimatedTravelTime = estimatedTravelTime;
//    }
//}





//package com.major.trip_service.entity;
//
//import jakarta.persistence.*;
//import java.time.LocalDate;
//import java.util.UUID;
//
//@Entity
//@Table(name = "trips")
//public class Trip {
//
//    @Id
//    @GeneratedValue(strategy = GenerationType.UUID)
//    private UUID id;
//
//    private UUID userId;
//
//    @Column(nullable = false)
//    private String startingPoint;
//
//    @Column(nullable = false)
//    private String destination;
//
//    private LocalDate startDate;
//
//    private LocalDate endDate;
//
//    private Double budget;
//
//    // New field to store the currency type
//    @Column(length = 10)
//    private String currency = "INR";
//
//    @Enumerated(EnumType.STRING)
//    private TripStatus status;
//
//    @Column(length = 1000)
//    private String description;
//
//    private LocalDate createdAt;
//
//    private LocalDate updatedAt;
//
//    private Double distance;
//
//    private String estimatedTravelTime;
//
//    // Constructors
//    public Trip() {
//        this.createdAt = LocalDate.now();
//        this.updatedAt = LocalDate.now();
//        this.currency = "INR"; // Defaulting to INR on instantiation
//    }
//
//    // Getters and Setters
//    public UUID getId() {
//        return id;
//    }
//
//    public void setId(UUID id) {
//        this.id = id;
//    }
//
//    public UUID getUserId() {
//        return userId;
//    }
//
//    public void setUserId(UUID userId) {
//        this.userId = userId;
//    }
//
//    public String getStartingPoint() {
//        return startingPoint;
//    }
//
//    public void setStartingPoint(String startingPoint) {
//        this.startingPoint = startingPoint;
//    }
//
//    public String getDestination() {
//        return destination;
//    }
//
//    public void setDestination(String destination) {
//        this.destination = destination;
//    }
//
//    public LocalDate getStartDate() {
//        return startDate;
//    }
//
//    public void setStartDate(LocalDate startDate) {
//        this.startDate = startDate;
//    }
//
//    public LocalDate getEndDate() {
//        return endDate;
//    }
//
//    public void setEndDate(LocalDate endDate) {
//        this.endDate = endDate;
//    }
//
//    public Double getBudget() {
//        return budget;
//    }
//
//    public void setBudget(Double budget) {
//        this.budget = budget;
//    }
//
//    // Currency Getter and Setter
//    public String getCurrency() {
//        return currency;
//    }
//
//    public void setCurrency(String currency) {
//        // Hardcoded protection: ignore incoming value and keep it INR
//        this.currency = "INR";
//    }
//
//    public TripStatus getStatus() {
//        return status;
//    }
//
//    public void setStatus(TripStatus status) {
//        this.status = status;
//    }
//
//    public String getDescription() {
//        return description;
//    }
//
//    public void setDescription(String description) {
//        this.description = description;
//    }
//
//    public LocalDate getCreatedAt() {
//        return createdAt;
//    }
//
//    public void setCreatedAt(LocalDate createdAt) {
//        this.createdAt = createdAt;
//    }
//
//    public LocalDate getUpdatedAt() {
//        return updatedAt;
//    }
//
//    public void setUpdatedAt(LocalDate updatedAt) {
//        this.updatedAt = updatedAt;
//    }
//
//    public Double getDistance() {
//        return distance;
//    }
//
//    public void setDistance(Double distance) {
//        this.distance = distance;
//    }
//
//    public String getEstimatedTravelTime() {
//        return estimatedTravelTime;
//    }
//
//    public void setEstimatedTravelTime(String estimatedTravelTime) {
//        this.estimatedTravelTime = estimatedTravelTime;
//    }
//}
//
////package com.major.trip_service.entity;
////
////import jakarta.persistence.*;
////import java.time.LocalDate;
////import java.util.UUID;
////
////@Entity
////@Table(name = "trips")
////public class Trip {
////
////    @Id
////    @GeneratedValue(strategy = GenerationType.UUID)
////    private UUID id;
////
////    private UUID userId;
////
////    @Column(nullable = false)
////    private String startingPoint;  // NEW: Where the journey starts from
////
////    @Column(nullable = false)
////    private String destination;    // Where the journey ends
////
////    private LocalDate startDate;
////
////    private LocalDate endDate;
////
////    private Double budget;
////
////    @Enumerated(EnumType.STRING)
////    private TripStatus status;
////
////    @Column(length = 1000)
////    private String description;
////
////    private LocalDate createdAt;
////
////    private LocalDate updatedAt;
////
////    // Optional: Distance between starting point and destination (calculated by AI)
////    private Double distance;
////
////    // Optional: Estimated travel time from start to destination
////    private String estimatedTravelTime;
////
////    // Constructors
////    public Trip() {
////        this.createdAt = LocalDate.now();
////        this.updatedAt = LocalDate.now();
////    }
////
////    // Getters and Setters
////    public UUID getId() {
////        return id;
////    }
////
////    public void setId(UUID id) {
////        this.id = id;
////    }
////
////    public UUID getUserId() {
////        return userId;
////    }
////
////    public void setUserId(UUID userId) {
////        this.userId = userId;
////    }
////
////    public String getStartingPoint() {
////        return startingPoint;
////    }
////
////    public void setStartingPoint(String startingPoint) {
////        this.startingPoint = startingPoint;
////    }
////
////    public String getDestination() {
////        return destination;
////    }
////
////    public void setDestination(String destination) {
////        this.destination = destination;
////    }
////
////    public LocalDate getStartDate() {
////        return startDate;
////    }
////
////    public void setStartDate(LocalDate startDate) {
////        this.startDate = startDate;
////    }
////
////    public LocalDate getEndDate() {
////        return endDate;
////    }
////
////    public void setEndDate(LocalDate endDate) {
////        this.endDate = endDate;
////    }
////
////    public Double getBudget() {
////        return budget;
////    }
////
////    public void setBudget(Double budget) {
////        this.budget = budget;
////    }
////
////    public TripStatus getStatus() {
////        return status;
////    }
////
////    public void setStatus(TripStatus status) {
////        this.status = status;
////    }
////
////    public String getDescription() {
////        return description;
////    }
////
////    public void setDescription(String description) {
////        this.description = description;
////    }
////
////    public LocalDate getCreatedAt() {
////        return createdAt;
////    }
////
////    public void setCreatedAt(LocalDate createdAt) {
////        this.createdAt = createdAt;
////    }
////
////    public LocalDate getUpdatedAt() {
////        return updatedAt;
////    }
////
////    public void setUpdatedAt(LocalDate updatedAt) {
////        this.updatedAt = updatedAt;
////    }
////
////    public Double getDistance() {
////        return distance;
////    }
////
////    public void setDistance(Double distance) {
////        this.distance = distance;
////    }
////
////    public String getEstimatedTravelTime() {
////        return estimatedTravelTime;
////    }
////
////    public void setEstimatedTravelTime(String estimatedTravelTime) {
////        this.estimatedTravelTime = estimatedTravelTime;
////    }
////}