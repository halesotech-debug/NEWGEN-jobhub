# JobHub - Professional Job Portal Platform

## Project Overview
JobHub is a comprehensive job portal developed by **Haleso Tech**. It connects students with employers through a secure, role-based platform.

## Tech Stack
- **Backend:** Java 21, Spring Boot 3.2.5, Spring Security (JWT), Spring Data JPA
- **Database:** MySQL 8
- **Frontend:** React + Vite (Pending Implementation)
- **Tools:** IntelliJ IDEA, Postman, Maven

## Current Features (Backend)
- [x] User Registration & Login (JWT Authentication)
- [x] Role-based Access Control (STUDENT, HR, ADMIN)
- [x] Student Profile Management
- [x] Employer Profile Management
- [x] BCrypt Password Hashing

## API Endpoints (Base URL: `http://localhost:8080`)

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and receive JWT token

### Student Profile (Requires `STUDENT` Bearer Token)
- `GET /api/student/profile` - Get current student profile
- `PUT /api/student/profile` - Update current student profile

### Employer Profile (Requires `HR` Bearer Token)
- `GET /api/employer/profile` - Get current employer profile
- `PUT /api/employer/profile` - Update current employer profile

## Setup Instructions
1. Clone the repository.
2. Create a MySQL database named `jobhub_db`.
3. Update `src/main/resources/application.properties` with your MySQL credentials.
4. Run `mvnw clean compile` to build the project.
5. Start `NewgenJobhubApplication.java`.
6. Test endpoints using Postman.