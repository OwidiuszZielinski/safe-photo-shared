# Hack4Defence – solution1

<p align="center"><h3><a href="https://youtu.be/XzmCm3BrrZ8">▶ Click here to watch the demo — no download required!</a></h3></p>


# About the Project

Application designed for managing,
publishing, and exchanging data and resources in a secure and efficient
way. The architecture focuses on performance, modularity, and strong
security.

------------------------------------------------------------------------

# Architecture & Technologies

The system consists of three core components:

## Backend -- NestJS

The backend is built with NestJS, a progressive Node.js framework based
on Express/Fastify. It provides:

-   modular structure,
-   dependency injection,
-   built-in validation,
-   clean and maintainable architecture.

The backend handles:

-   business logic,
-   user management,
-   file uploading and processing,
-   communication with MinIO,
-   authentication and authorization via Keycloak.

Swagger is available at: **http://localhost:4000/api**

------------------------------------------------------------------------

## Frontend -- Vue.js 3

The frontend uses:

-   Vue 3
-   Vite
-   auto-generated API clients (`npm run generate:api`) based on the
    OpenAPI specification

The UI is lightweight, fast, and easy to extend.

Accessible at: **http://localhost:5173**

------------------------------------------------------------------------

## Storage -- MinIO (Amazon S3 Compatible)

All images and files are stored in MinIO, a high-performance object
storage solution compatible with Amazon S3.

MinIO offers:

-   compatibility with S3 API,
-   secure upload and download,
-   IAM-style access policies,
-   presigned URLs with temporary permissions.

This ensures scalable and secure media handling.

------------------------------------------------------------------------

## Authentication & Security -- Keycloak

Authentication and user management are handled by Keycloak.

Keycloak provides:

-   user registration and login,
-   JWT token generation,
-   role-based access control,
-   session management,
-   secure integration with NestJS guards and middleware.

### Security Overview

The system follows modern security practices:

-   Keycloak controls authentication and token lifecycle,
-   backend endpoints are protected by NestJS guards,
-   JWT ensures secure authorization,
-   MinIO stores files privately and issues short-lived presigned URLs,
-   no sensitive data is exposed on the frontend.

------------------------------------------------------------------------

# Getting Started

## Requirements

-   Docker
-   Node.js v22.14.0
-   npm 10.9.2
-   NestJS CLI
-   make

------------------------------------------------------------------------

# Running the Backend

``` bash
git clone <repository>
cd backend
cp .env.example .env   # configuration prepared for testing
make dev
npm install
npm run start
```

Swagger documentation: **http://localhost:4000/api**

------------------------------------------------------------------------

# Running the Frontend

``` bash
cd frontend
npm install
cp .env.example .env
npm run generate:api
npm run dev
```

Application available at: **http://localhost:5173**

Register a user to begin using the application.