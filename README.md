# TripGenni

AI-powered trip planner with a React frontend and Spring Boot microservices backend.

Repository: [https://github.com/Shailendra0320/TripGenni](https://github.com/Shailendra0320/TripGenni)

## Project structure

```
Tripgenni_fullcode/
├── README.md                 # This file
├── Trigenni_backend/         # Spring Boot microservices
│   ├── README.md
│   ├── ServiceRegistry/      # Eureka (8761)
│   ├── api-gateway/          # Spring Cloud Gateway (9090)
│   ├── auth-service/         # JWT auth (8085)
│   ├── user-service/         # Profiles & preferences (8082)
│   ├── trip-service/         # Trips, itinerary, expenses (8083)
│   ├── notification-service/ # Email / RabbitMQ (8084)
│   └── ai-service/           # Ollama itinerary generation (8089)
└── Tripgenni_frontend/
    ├── README.md
    └── tripgenni/            # React + Vite app (5173)
```

## Tech stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 19, Vite, Tailwind CSS, Axios, React Router, Leaflet |
| Backend | Java 21, Spring Boot 3.5.x, Spring Cloud Gateway, Eureka, OpenFeign, Spring Security + JWT |
| Data | MySQL (`auth_db`, `user_db`, `trip_db`, `notification_db`) |
| Messaging | RabbitMQ (notification service, optional) |
| AI | Spring AI + Ollama (`llama3.2` by default) |

## Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 18+
- MySQL 8+
- (Optional) RabbitMQ for queued emails
- (Optional) [Ollama](https://ollama.com) for AI trip generation

## Quick start

### 1. Databases

MySQL should be running locally. Services create DBs automatically when `createDatabaseIfNotExist=true` is set. Update DB username/password in each service `application.properties` to match your machine.

### 2. Start backend (order matters)

```bash
# 1) Eureka
cd Trigenni_backend/ServiceRegistry
./mvnw spring-boot:run

# 2) Auth
cd ../auth-service
./mvnw spring-boot:run

# 3) User
cd ../user-service
./mvnw spring-boot:run

# 4) Trip
cd ../trip-service
./mvnw spring-boot:run

# 5) Notification
cd ../notification-service
./mvnw spring-boot:run

# 6) AI (needs Ollama running)
cd ../ai-service
./mvnw spring-boot:run

# 7) API Gateway (optional if frontend calls services directly)
cd ../api-gateway/api-gateway
./mvnw spring-boot:run
```

On Windows PowerShell use `.\mvnw.cmd spring-boot:run` in each service folder.

### 3. Start frontend

```bash
cd Tripgenni_frontend/tripgenni
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### 4. AI (optional)

```bash
ollama pull llama3.2
ollama serve
```

## Service ports

| Service | Port |
|---------|------|
| Eureka / ServiceRegistry | 8761 |
| API Gateway | 9090 |
| user-service | 8082 |
| trip-service | 8083 |
| notification-service | 8084 |
| auth-service | 8085 |
| ai-service | 8089 |
| Frontend (Vite) | 5173 |

## How frontend talks to backend

The React app currently calls microservices **directly** using Vite env URLs (not the gateway):

- Auth → `http://localhost:8085`
- User → `http://localhost:8082`
- Trip → `http://localhost:8083`
- Notification → `http://localhost:8084`
- AI → `http://localhost:8089`

Gateway on `9090` is available for routed access (`/auth/**`, `/user/**`, `/trip/**`, `/ai/**`, `/notification/**`).

## Main features

- Register / login with JWT + refresh token
- User profile, preferences, saved destinations
- Create / edit trips, itinerary days, activities, expenses
- AI itinerary generation (Ollama)
- Email notifications (Gmail SMTP + optional RabbitMQ)

## Documentation

- Backend details: [`Trigenni_backend/README.md`](Trigenni_backend/README.md)
- Frontend details: [`Tripgenni_frontend/README.md`](Tripgenni_frontend/README.md)

## Notes

- Keep secrets (DB passwords, mail app passwords, JWT secret) out of public commits when possible; use local env overrides.
- Start Eureka before other services so they can register.
