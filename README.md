
# MediSlot - Clinic Appointment Booking System

## Project Description
MediSlot is a web application for managing clinic appointments.
Patients can register, log in, book appointments and track their bookings.
Doctors can manage their availability and appointment status.

## Technologies Used
- React JS
- Vite
- React Router
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Bcrypt
- Node Cache
- EventEmitter

## Project Structure
- frontend: React application
- backend: Express REST API
- models: MongoDB schemas
- routes: API endpoints
- middleware: Authentication and validation
- events: Background appointment events
- listeners: Reminder processing

## MongoDB Setup
1. Install MongoDB Community Server.
2. Start MongoDB service.
3. Connect using MongoDB Compass.
4. Use database name medislot.
5. Configure MONGO_URI in backend/.env.

## Backend Setup
Open terminal:

cd backend
npm install
npm run seed
npm start

Backend URL:
http://localhost:5000

## Frontend Setup
Open another terminal:

cd frontend
npm install
npm run dev

Frontend URL:
http://localhost:5173

## API Endpoints
POST /api/v1/auth/register
POST /api/v1/auth/login
GET /api/v1/doctors
PATCH /api/v1/doctors/:id
POST /api/v1/appointments
GET /api/v1/appointments/my
PATCH /api/v1/appointments/:id/cancel
PATCH /api/v1/appointments/:id/status

## Richardson Maturity Model
MediSlot uses Level 2 of the Richardson Maturity Model.
It uses resource-based URLs, HTTP methods and appropriate HTTP status codes.
It does not implement HATEOAS links, so it does not reach Level 3.

## Lazy Loading Performance

| Version | Main JS Bundle |
|---|---|
| Before lazy loading | Fill after measuring |
| After lazy loading | Fill after measuring |

DoctorPanel is loaded using React.lazy and Suspense.
Its separate JavaScript chunk is loaded when the doctor route is opened.

## Cache Performance

| Request | Cache | Response Time |
|---|---|---|
| 1 | MISS | Fill from Postman |
| 2 | MISS | Fill from Postman |
| 3 | MISS | Fill from Postman |
| 4 | HIT | Fill from Postman |
| 5 | HIT | Fill from Postman |
| 6 | HIT | Fill from Postman |

Average MISS time = (MISS1 + MISS2 + MISS3) / 3
Average HIT time = (HIT1 + HIT2 + HIT3) / 3

The cache reduces database reads and should improve response time
for frequently requested doctor data.

## Scaling Analysis
With three backend instances, each instance has its own local cache.
Therefore, one instance may contain stale data after another updates a doctor.
A shared Redis cache with invalidation or pub/sub should replace local caching.
The in-process EventEmitter works only inside one instance; use a shared
message broker such as RabbitMQ or Redis Streams for distributed events.
The slot-clash check can race across instances, so use a database-level
unique constraint or atomic booking operation.
Stateless backend instances should share external state and services.

## Doctor Demo Login
Email: doctor@medislot.com
Password: Doctor@123

Change the demo password before any real deployment.
