# TripGenni Backend

Spring Boot microservices for TripGenni (AI trip planner).

## Services

| Service | Port | Responsibility |
|---------|------|----------------|
| `ServiceRegistry` | 8761 | Netflix Eureka service discovery |
| `api-gateway` | 9090 | Spring Cloud Gateway + CORS |
| `auth-service` | 8085 | Register, login, JWT, refresh, validate |
| `user-service` | 8082 | Profiles, preferences, saved destinations |
| `trip-service` | 8083 | Trips, itinerary, activities, expenses, AI trip create |
| `notification-service` | 8084 | Email + RabbitMQ notification events |
| `ai-service` | 8089 | Itinerary generation via Spring AI + Ollama |

## Tech stack

- Java 21
- Spring Boot 3.5.x
- Spring Cloud (Eureka, Gateway, OpenFeign)
- Spring Security + JJWT
- Spring Data JPA + MySQL
- Spring Mail + Thymeleaf templates
- RabbitMQ (notification service)
- Spring AI Ollama

## Prerequisites

- JDK 21
- Maven Wrapper (`mvnw` / `mvnw.cmd`) in each service
- MySQL 8 running on `localhost:3306`
- Optional: RabbitMQ on `localhost:5672`
- Optional: Ollama on `localhost:11434` with `llama3.2`

Update DB credentials in each service:

`src/main/resources/application.properties`

## Start order

1. `ServiceRegistry`
2. `auth-service`
3. `user-service`
4. `trip-service`
5. `notification-service`
6. `ai-service`
7. `api-gateway` (optional)

Example (Windows):

```powershell
cd ServiceRegistry
.\mvnw.cmd spring-boot:run
```

Repeat in each service directory.

## Key API paths

### Auth (`8085`)

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET  /api/auth/validate`

### User (`8082`)

- `POST/GET/PUT /api/users/profile...`
- `POST/GET/PUT /api/users/preferences...`
- `POST/GET/DELETE /api/users/destinations...`

### Trip (`8083`)

- `POST /api/trips/ctrip`
- `GET  /api/trips/user/{userId}`
- `GET/PUT/PATCH/DELETE /api/trips/{tripId}`
- `POST /api/trips/ai`
- itinerary / activity / expense endpoints under `/api/trips/...`

### AI (`8089`)

- `POST /api/ai/generate`
- `GET  /api/ai/health`

### Notification (`8084`)

- `POST /api/v1/notifications/email`
- events/stats endpoints under `/api/v1/notifications/...`

## Gateway routes (`9090`)

| Predicate | Target |
|-----------|--------|
| `/auth/**` | `auth-service` |
| `/user/**` | `user-service` |
| `/trip/**` | `trip-service` |
| `/ai/**` | `ai-service` |
| `/notification/**` | `notification-service` |

StripPrefix=1 is applied. Controllers still use `/api/...`, so a gateway call looks like:

`http://localhost:9090/auth/api/auth/login`

## Inter-service calls

`trip-service` uses OpenFeign:

- AI → `http://localhost:8089/api/ai/generate`
- User profile → `http://localhost:8082/api/users/profile/{userId}`
- Auth validate → Eureka `auth-service` `/api/auth/validate`

## Notification mail setup

Set in `notification-service/.env` or environment:

```
MAIL_USERNAME=your-gmail@gmail.com
MAIL_PASSWORD=your-app-password
```

## Eureka dashboard

[http://localhost:8761](http://localhost:8761)

## Notes

- `ai-service` and `notification-service` must not share a port (AI is **8089**, notification is **8084**).
- JWT secret must match between `auth-service` and `trip-service`.
- Folder name is historically `Trigenni_backend` (typo kept for GitHub path compatibility).
