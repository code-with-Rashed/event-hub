# Event Hub API

A scalable, modular backend API for managing community events, ticket
reservations, seat availability, and role-based event organization.

## Project Links

- **GitHub Repository:** https://github.com/code-with-Rashed/event-hub
- **Live API Base URL:** https://event-hub-three-umber.vercel.app
- **Assignment Specification:**
  https://github.com/Apollo-Level2-Web-Dev/B8A2/blob/main/README.md

## Overview

Event Hub provides an API for attendees to discover events and reserve
tickets, while organizers can manage the events they create. It includes
JWT-based authentication, role-based authorization, booking management,
and seat-inventory rules.

### User Roles

---

Role Permissions

---

`attendee` Register, log in, browse/search
events, book tickets, view own
bookings, and cancel own bookings.

`organizer` Attendee permissions except booking
tickets for their own events;
create, update, and delete events
they own.

---

## Technology Stack

- Node.js
- TypeScript
- Express.js 5
- PostgreSQL
- `pg` (PostgreSQL connection pool)
- JSON Web Token (`jsonwebtoken`)
- `bcryptjs` for password hashing
- Zod for validation
- `dotenv`
- `tsup` and `tsx`

## Core Features

- User registration and login
- Secure password hashing
- JWT authentication
- Role-based access control (`attendee` and `organizer`)
- Create, read, update, and delete events
- Search events by title or description
- Book multiple tickets with automatic total-price calculation
- Validate available seats before confirming a booking
- Prevent organizers from booking their own events
- View the authenticated user's booking history
- Cancel bookings and restore available seats
- Centralized error responses

## Installation and Local Setup

### Prerequisites

- Node.js (LTS)
- PostgreSQL
- npm

### 1. Clone the repository

```bash
git clone https://github.com/code-with-Rashed/event-hub.git
cd event-hub
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
```

Use your own database connection string and a strong, private JWT
secret. Do not commit the `.env` file.

### 4. Run in development

```bash
npm run dev
```

### 5. Build and run for production

```bash
npm run build
npm start
```

## Environment Variables

Variable Description

---

`PORT` Port used by the Express server.
`DATABASE_URL` PostgreSQL connection string.
`JWT_SECRET` Secret used to sign and verify JWTs.
`JWT_EXPIRES_IN` JWT expiration duration, for example `7d`.

An `.env.example` file is included in the repository.

## API Documentation

**Base URL**

```text
https://event-hub-three-umber.vercel.app
```

All routes below are relative to this base URL. Protected routes require
an access token in the `Authorization` header:

```http
Authorization: Bearer <JWT_TOKEN>
```

The API also accepts the token without the `Bearer` prefix, as specified
in the assignment.

### 1. Authentication

Method Endpoint Access Description

---

`POST` `/api/v1/auth/signup` Public Register a user.
`POST` `/api/v1/auth/login` Public Log in and receive a JWT.

**Signup request body**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "attendee"
}
```

`role` is optional and defaults to `attendee`. Supported roles are
`attendee` and `organizer`.

**Login request body**

```json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

### 2. Events

---

Method Endpoint Access Description

---

`POST` `/api/v1/events` Organizer Create an event.

`GET` `/api/v1/events` Public Get all events.

`GET` `/api/v1/events?search=typescript` Public Search events by
title or
description.

`GET` `/api/v1/events/:id` Public Get one event,
including
organizer
information.

`PATCH` `/api/v1/events/:id` Event owner Update an event.
(organizer)

`DELETE` `/api/v1/events/:id` Event owner Delete an event
(organizer) when it has no
confirmed
bookings.

---

**Create event request body**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "A session about TypeScript architecture and modular design.",
  "category": "tech",
  "date": "2027-02-10T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 50,
  "price": 1500
}
```

The organizer ID is taken from the authenticated user's JWT, not from
the request body. Available seats are initialized to the total seat
count.

**Update event request body**

Send at least one supported field. Only provided fields should be
updated.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

When total seats change, available seats must account for already
confirmed tickets. The total cannot be reduced below the number of
tickets already sold. A price change applies to future bookings;
existing booking totals remain unchanged.

### 3. Bookings

---

Method Endpoint Access Description

---

`POST` `/api/v1/bookings` Authenticated Book tickets for
user an event.

`GET` `/api/v1/bookings` Authenticated Get the current
user user's bookings.

`PATCH` `/api/v1/bookings/:id/cancel` Booking owner Cancel a booking.

---

**Create booking request body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The API validates the event, booking permissions, event date, and
available seats. The total price is calculated by the server using the
ticket quantity and event price.

A user cannot book tickets for an event they organized.

## Business Rules

- All events are publicly viewable.
- Only organizers can create events.
- Organizers can update or delete only their own events.
- An organizer cannot book tickets for their own event.
- Ticket quantity must be a positive number.
- A booking cannot be made for an event that has already passed.
- A booking cannot exceed the available seat count.
- Confirmed bookings reduce available seats.
- Cancelling a valid booking restores its seats.
- A booking can only be cancelled by its owner and before the event
  has passed.
- An event with confirmed bookings cannot be deleted.
- Passwords must never be returned in API responses.

## Response Format

**Success response**

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

**Error response**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

### HTTP Status Codes

Status Meaning

---

`200` Request successful
`201` Resource created
`400` Invalid input or business-rule validation failure
`401` Missing, expired, or invalid authentication token
`403` Insufficient permission or resource ownership
`404` Requested resource not found
`409` Duplicate email or conflicting resource state
`500` Unexpected server error

## Database Design

The application uses PostgreSQL with three core entities:

- **users** --- user details, hashed password, role, and timestamps.
- **events** --- event information, seat inventory, price, and
  organizer reference.
- **bookings** --- attendee, event, ticket quantity, total price,
  booking status, and timestamps.

Foreign keys and database constraints help maintain relational
integrity. Database operations should use parameterized SQL queries.

## Technical Interview Videos

As required by the assignment, I completed the following two video
tasks:

---

Video Topic Public Video Link

---

1 JWT Authentication : **https://drive.google.com/file/d/1463b2BpQ1WzmMkSwGDhneaHBYDO9oI2Y/view?usp=sharing**
authentication and  
 secure JWT verification
in Express middleware

2 Role-Based Authorization : **https://drive.google.com/file/d/1ZcHq07Zo1blLqPAPu3CwV0QaTG9ggPwJ/view?usp=sharing**
What is RBAC and how implement role-based access control

---

## Project Structure

The source code is organized inside the `src/` directory using a modular
backend structure. The application follows separation of concerns
between routing, request handling, business logic, and database
operations.

event-hub project's  visual diagram
![Event-Hub Diagram](./event-hub-diagram.png)


## Author

**MD Rashed Alam**

- GitHub: https://github.com/code-with-Rashed

---

This project was developed as part of the Backend Development Assignment 2.
