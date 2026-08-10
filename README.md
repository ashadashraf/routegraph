# RouteGraph

## Graph-Based Mobility Eligibility & Route Intelligence Engine

RouteGraph is a graph-powered decision engine for mobility operators that determines whether a driver can legally and operationally serve a ride and recommends the strongest eligible driver for dispatch.

The system addresses a real mobility-operations problem:

> Given a pickup location, destination, available drivers, vehicles, operators, permits, and regional rules, which drivers are actually eligible to serve the trip, and which eligible driver should be dispatched?

Instead of treating eligibility as a collection of disconnected database conditions, RouteGraph models the operational relationships as a graph and uses graph traversal to produce an explainable dispatch decision.

---

## Table of Contents

- [Business Problem](#business-problem)
- [Solution](#solution)
- [How RouteGraph Works](#how-routegraph-works)
- [Example](#example)
- [Architecture](#architecture)
- [Graph Model](#graph-model)
- [Technology Stack](#technology-stack)
- [API](#api)
- [Running Locally](#running-locally)
- [Deploying to Vercel](#deploying-to-vercel)
- [Seeding the Graph](#seeding-the-graph)
- [Testing](#testing)
- [Business Value](#business-value)
- [Current Scope](#current-scope)
- [Future Extensions](#future-extensions)
- [Project Structure](#project-structure)
- [Design Principles](#design-principles)

---

# Business Problem

Mobility operators frequently need to make dispatch decisions across complex geographic, regulatory, and operational boundaries.

A driver being available does **not** necessarily mean that the driver can legally or operationally serve a particular trip.

For example, a driver may be unavailable for a route because:

- their permit does not cover the destination region
- their operator does not have the required route authorization
- their vehicle class is not permitted for the trip
- the trip crosses a state or regulatory boundary
- the driver is not currently available
- the driver's operational relationships do not satisfy the route requirements

Traditional implementations often turn this into increasingly complex conditional logic and database joins.

The problem becomes particularly difficult when eligibility depends on relationships such as:

```text
Driver
  │
  ├── operates
  ▼
Vehicle
  │
  └── belongs to
      ▼
Vehicle Class

Driver
  │
  └── works for
      ▼
Operator
          │
          └── holds
              ▼
            Permit
              │
              ├── valid in
              ▼
            Region
```

RouteGraph represents these relationships directly in a graph.

---

# Solution

RouteGraph separates the dispatch problem into two stages:

### 1. Eligibility

Determine whether a driver can serve a particular route.

The engine evaluates:

- driver availability
- pickup-region coverage
- destination-region coverage
- interstate status
- permit coverage
- vehicle-class permissions
- route permissions

### 2. Dispatch Ranking

Among eligible drivers, calculate a dispatch score and recommend the strongest candidate.

The result is therefore not simply:

```text
driver_id = X
```

Instead, RouteGraph produces:

```text
Eligible
    +
Why eligible
    +
Why other candidates were rejected
    +
Ranking
    +
Recommended driver
```

This makes the dispatch decision explainable and auditable.

---

# How RouteGraph Works

Given:

```text
Pickup
Destination
```

RouteGraph:

1. Identifies the pickup and destination regions.
2. Determines the geographic relationship between them.
3. Detects whether the trip is interstate.
4. Finds available drivers.
5. Traverses driver → vehicle → vehicle class relationships.
6. Traverses driver → operator → permit relationships.
7. Determines which regions each permit covers.
8. Validates route eligibility.
9. Validates vehicle-class eligibility.
10. Removes or marks invalid candidates.
11. Scores eligible candidates.
12. Ranks the candidates.
13. Recommends the strongest eligible driver.
14. Provides an explanation for eligibility or rejection.

The decision flow can be summarized as:

```text
                    Ride Request
                         │
                         ▼
               Pickup + Destination
                         │
                         ▼
                Region Resolution
                         │
                         ▼
                Interstate Check
                         │
                         ▼
                Available Drivers
                         │
                         ▼
              Graph Relationship
                 Traversal
                         │
          ┌──────────────┴──────────────┐
          ▼                             ▼
    Route Eligibility           Vehicle Eligibility
          │                             │
          └──────────────┬──────────────┘
                         ▼
                  Eligible Drivers
                         │
                         ▼
                   Dispatch Score
                         │
                         ▼
                 Ranked Candidates
                         │
                         ▼
                Recommended Driver
```

---

# Example

Consider a ride request:

```text
Kasaragod Central
        │
        ▼
Mangalore Central
```

The engine identifies the trip as:

```text
Kerala → Karnataka
```

Therefore, it is an interstate trip and requires the relevant route and permit relationships to be satisfied.

The seeded demonstration graph contains four available drivers for this scenario.

The engine produces:

```text
4 available
3 eligible
1 rejected
```

## Recommended Driver

```text
Arjun Nair

Vehicle:       Toyota Etios
Class:         Sedan
Operator:      NorthStar Mobility

Rating:        4.9
Acceptance:    96%
Completed:     1,840 rides

Dispatch Score: 145.2
```

Arjun satisfies the required route and vehicle permissions and receives the highest dispatch score among eligible candidates.

## Rejected Candidate

Another available driver, Sameer Khan, is rejected:

```text
Driver:          Sameer Khan
Vehicle:         Hyundai Aura
Operator:        LocalRide

Route Permitted:  false
Vehicle Permitted: true
Eligible:          false
```

The reason is:

```text
Required permit does not cover the route.
```

This demonstrates an important business distinction:

> **Availability does not imply eligibility.**

A driver can be online and available but still be unable to legally serve a particular route.

---

# Architecture

```text
┌─────────────────────────────────────────────┐
│                 Dispatcher                  │
│            React + TypeScript               │
└──────────────────────┬──────────────────────┘
                       │
                       │ REST / JSON
                       ▼
┌─────────────────────────────────────────────┐
│                  FastAPI                    │
│                 API Layer                   │
└──────────────────────┬──────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────┐
│          Eligibility / Dispatch             │
│                 Services                    │
└──────────────────────┬──────────────────────┘
                       │
                       │ Cypher
                       ▼
┌─────────────────────────────────────────────┐
│                  CognoDB                    │
│              Graph Database                 │
└──────────────────────┬──────────────────────┘
                       │
       ┌───────────────┼────────────────┐
       │               │                │
       ▼               ▼                ▼
    Drivers         Vehicles         Operators
       │               │                │
       │               ▼                ▼
       │         Vehicle Classes      Permits
       │                                  │
       └──────────────────┬───────────────┘
                          ▼
                       Regions
                          │
                          ▼
                        Rules
```

---

# Graph Model

The core domain is represented through connected graph entities.

## Primary Nodes

```text
Driver
Vehicle
VehicleClass
Operator
Permit
Region
Location
Rule
```

## Important Relationships

Conceptually:

```text
Driver
  │
  ├── DRIVES ───────────────► Vehicle
  │                              │
  │                              └── HAS_CLASS ──► VehicleClass
  │
  └── WORKS_FOR ────────────► Operator
                                 │
                                 └── HOLDS ─────► Permit
                                                    │
                                                    ├── VALID_IN ──► Region
                                                    │
                                                    └── ALLOWS ────► VehicleClass
```

Locations and regions provide the geographic context required to determine whether a ride crosses an operational or regulatory boundary.

---

# Why a Graph Database?

The core problem is relationship-heavy.

A dispatch decision can depend on a chain such as:

```text
Driver
  → Operator
    → Permit
      → Region
```

while simultaneously depending on:

```text
Driver
  → Vehicle
    → Vehicle Class
```

and:

```text
Pickup
  → Region

Destination
  → Region
```

A graph model makes these relationships first-class data rather than forcing every decision into large collections of relational joins and application-level conditionals.

This makes the system particularly suitable for scenarios where eligibility depends on changing relationships between:

- drivers
- fleets
- operators
- permits
- geographic regions
- vehicle classes
- operational rules

---

# Technology Stack

## Backend

- Python
- FastAPI
- Neo4j-compatible Python driver
- Cypher

## Database

- CognoDB
- Graph data model

## Frontend

- React
- TypeScript
- Vite
- Lucide React

---

# API

## Dispatch Recommendation

```http
POST /api/v1/eligibility/dispatch
```

### Request

```json
{
  "pickup_location_id": "loc-kasaragod-center",
  "dropoff_location_id": "loc-mangalore-center"
}
```

### Response

The endpoint returns:

- pickup location
- dropoff location
- number of available candidates
- number of eligible candidates
- recommended driver
- ranked candidate list
- route permission status
- vehicle permission status
- dispatch score

Example structure:

```json
{
  "pickup_location_id": "loc-kasaragod-center",
  "dropoff_location_id": "loc-mangalore-center",
  "available_candidates": 4,
  "eligible_candidates": 3,
  "recommended_driver": {
    "driver_id": "driver-arjun",
    "driver_name": "Arjun Nair",
    "eligible": true,
    "route_permitted": true,
    "vehicle_permitted": true,
    "dispatch_score": 145.2
  },
  "candidates": []
}
```

---

## Individual Driver Eligibility

```http
POST /api/v1/eligibility/driver
```

### Request

```json
{
  "driver_id": "driver-sameer",
  "pickup_location_id": "loc-kasaragod-center",
  "dropoff_location_id": "loc-mangalore-center"
}
```

### Response

The endpoint evaluates one specific driver and returns:

- driver details
- vehicle details
- operator
- pickup region
- destination region
- interstate status
- pickup permission
- destination permission
- vehicle permission
- route permission
- final eligibility
- decision reason

Example:

```json
{
  "driver_id": "driver-sameer",
  "driver_name": "Sameer Khan",
  "vehicle_model": "Hyundai Aura",
  "vehicle_class": "Sedan",
  "operator_name": "LocalRide",
  "is_interstate": true,
  "route_permitted": false,
  "vehicle_permitted": true,
  "eligible": false,
  "decision_reason": "Required permit does not cover the route"
}
```

---

## Eligible Drivers

```http
POST /api/v1/eligibility/drivers
```

### Request

```json
{
  "pickup_location_id": "loc-kasaragod-center",
  "dropoff_location_id": "loc-mangalore-center"
}
```

This endpoint evaluates the available driver pool and returns the drivers that satisfy the eligibility rules.

---

# Running Locally

## Prerequisites

Make sure the following are available:

- Python
- Node.js / npm
- CognoDB instance
- CognoDB connection credentials

---

## Backend Setup

From the repository root:

```powershell
cd backend
```

Create/activate the Python virtual environment if required.

Install dependencies:

```powershell
pip install -r requirements.txt
```

Configure environment variables using the project's `.env.example`.

Then start FastAPI:

```powershell
uvicorn app.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

---

# Frontend Setup

From the repository root:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start Vite:

```powershell
npm run dev
```

Frontend:

```text
http://localhost:5173
```

The frontend communicates with the FastAPI backend and displays the real dispatch-engine results.

---

# Deploying to Vercel

Deploy the frontend and backend as two separate Vercel projects.

## Frontend Project

Import the repository in Vercel and set the project root directory to `frontend`.

The checked-in `frontend/vercel.json` provides these settings:

```text
Framework Preset: Vite
Install Command: npm ci
Build Command: npm run build
Output Directory: dist
```

After the backend is deployed, add this environment variable to the frontend project:

```text
VITE_API_URL=https://your-backend.vercel.app
```

Redeploy the frontend after setting `VITE_API_URL`.

## Backend Project

Import the same repository again in Vercel and set the project root directory to `backend`.

Add these environment variables to the backend project:

```text
COGNODB_URI
COGNODB_USERNAME
COGNODB_PASSWORD
CORS_ALLOW_ORIGINS=https://your-frontend.vercel.app
```

For local development, keep both localhost origins:

```text
CORS_ALLOW_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

To support both local and deployed frontend origins in one backend environment, use a comma-separated value:

```text
CORS_ALLOW_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,https://your-frontend.vercel.app
```

Seed the CognoDB graph before testing the deployed app.

## Deployment Order

1. Deploy the backend from `backend`.
2. Copy the backend deployment URL.
3. Set frontend `VITE_API_URL` to that backend URL.
4. Set backend `CORS_ALLOW_ORIGINS` to the frontend deployment URL.
5. Redeploy both projects after environment variables are configured.

---

# Seeding the Graph

From the repository root:

```powershell
python scripts/seed.py
```

The seed creates the demonstration graph containing:

- drivers
- vehicles
- vehicle classes
- operators
- permits
- regions
- locations
- rules

The seeded data is designed to demonstrate both successful and rejected dispatch decisions.

---

# Testing

RouteGraph includes several executable test scripts.

## Business Scenario Tests

```powershell
python scripts/test_business_scenarios.py
```

These verify important business rules such as:

- interstate dispatch
- restricted driver handling
- offline driver exclusion

---

## Driver Eligibility Test

```powershell
python scripts/test_driver_eligibility.py
```

This verifies the graph-based individual-driver eligibility decision.

---

## Dispatch Test

```powershell
python scripts/test_dispatch.py
```

This verifies:

- candidate discovery
- eligibility evaluation
- candidate ranking
- dispatch recommendation

---

## API Smoke Test

With FastAPI running:

```powershell
python scripts/test_api.py
```

This verifies the complete API path and confirms that the expected driver is recommended for the demonstration route.

---

# Business Value

RouteGraph demonstrates how graph-based decision intelligence can reduce manual dispatch validation and make mobility operations more reliable.

Without a centralized eligibility engine, a dispatcher may need to perform a sequence of checks:

```text
Dispatcher
    │
    ▼
Check driver availability
    │
    ▼
Check vehicle
    │
    ▼
Check vehicle class
    │
    ▼
Check operator
    │
    ▼
Check permit
    │
    ▼
Check pickup region
    │
    ▼
Check destination region
    │
    ▼
Make dispatch decision
```

RouteGraph converts this into a single decision workflow:

```text
Ride Request
    │
    ▼
Graph Traversal
    │
    ▼
Eligibility Evaluation
    │
    ▼
Candidate Filtering
    │
    ▼
Dispatch Ranking
    │
    ▼
Explainable Recommendation
```

This can help mobility operators:

- reduce manual eligibility checks
- prevent invalid dispatches
- make regulatory decisions explainable
- centralize complex operational rules
- support multiple operators and fleets
- make dispatch decisions auditable
- adapt the decision engine as geographic or regulatory relationships change

---

# Current Scope

This project intentionally focuses on the core graph-based decision engine rather than attempting to implement a complete production ride-hailing platform.

The current implementation demonstrates:

- graph-based eligibility
- interstate route detection
- permit validation
- vehicle-class validation
- driver availability filtering
- candidate ranking
- explainable rejection
- dispatch recommendation
- REST API integration
- operational dashboard UI

The system currently uses a seeded demonstration dataset.

---

# Dispatch Scoring

The current dispatch score is a deliberately simple demonstrative heuristic:

```text
rating × 20
+
acceptance_rate × 30
+
completed_rides / 100
```

The purpose of the score is to demonstrate the ranking stage of the decision engine rather than claim that this is a production-grade dispatch optimization algorithm.

For example:

```text
Driver performance
        │
        ├── Rating
        ├── Acceptance rate
        └── Completed rides
                │
                ▼
        Dispatch Score
                │
                ▼
        Candidate Ranking
```

A production implementation could use a more sophisticated optimization model and additional real-time signals.

---

# Future Extensions

The current architecture provides a foundation for extending the decision engine with additional operational signals.

Potential future inputs include:

- real-time driver location
- ETA
- traffic conditions
- demand intensity
- vehicle capacity
- passenger requirements
- pricing
- driver preferences
- historical route performance
- cancellation probability
- driver workload
- geographic restrictions
- dynamic regulatory rules
- time-based permits
- airport-specific permits
- city-specific operating rules

The graph model can also be extended to represent more complex regulatory and operational relationships without fundamentally changing the API contract.

---

# Potential Production Evolution

A production version could evolve toward:

```text
                     Ride Request
                          │
                          ▼
                  Route Intelligence
                          │
             ┌────────────┼────────────┐
             ▼            ▼            ▼
        Eligibility      ETA        Demand
             │            │            │
             └────────────┼────────────┘
                          ▼
                  Candidate Ranking
                          │
                          ▼
                  Dispatch Decision
                          │
                          ▼
                    Explanation
```

Real-time driver location and dynamic operational signals could be incorporated alongside the graph-based regulatory eligibility layer.

This separation allows regulatory eligibility and operational optimization to evolve independently.

---

# Project Structure

```text
RouteGraph/
│
├── backend/
│   ├── requirements.txt
│   │
│   └── app/
│       ├── __init__.py
│       │
│       ├── api/
│       │   ├── eligibility.py
│       │   └── dispatch.py
│       │
│       ├── core/
│       │   ├── config.py
│       │   └── __init__.py
│       │
│       ├── db/
│       │   ├── cognodb.py
│       │   └── __init__.py
│       │
│       └── services/
│           ├── eligibility.py
│           └── ...
│
├── cypher/
│   ├── dispatch_recommendation.cypher
│   ├── driver_eligibility.cypher
│   └── eligible_drivers.cypher
│
├── docs/
│   └── architecture.md
│
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx
│       ├── App.css
│       ├── index.css
│       └── main.tsx
│
├── scripts/
│   ├── seed.py
│   ├── test_business_scenarios.py
│   ├── test_driver_eligibility.py
│   ├── test_dispatch.py
│   └── test_api.py
│
├── .env.example
├── .gitignore
└── README.md
```

> The exact contents of individual directories may evolve as the project grows; the structure above represents the current logical organization of the implementation.

---

# Design Principles

## 1. Relationship-Aware Decisions

Eligibility is fundamentally a relationship problem.

A driver is not eligible simply because the driver exists or is available. Eligibility depends on connected entities such as:

```text
Driver
→ Vehicle
→ Vehicle Class
→ Operator
→ Permit
→ Region
```

---

## 2. Eligibility Before Ranking

The system follows an important dispatch principle:

```text
Availability
    ↓
Eligibility
    ↓
Ranking
    ↓
Recommendation
```

An ineligible driver must never win a dispatch ranking simply because they have a high rating.

---

## 3. Explainability

The system should be able to answer not only:

> "Who should we dispatch?"

but also:

> "Why?"

For example:

```text
Eligible:
Route permitted
Vehicle permitted
```

or:

```text
Rejected:
Required permit does not cover the route.
```

This is particularly important for operational and regulatory decisions.

---

## 4. Business Rules in the Decision Layer

The graph stores the relationships and operational facts.

The eligibility and dispatch services interpret those relationships into business decisions.

This keeps the system extensible as new rules are introduced.

---

# What This Project Demonstrates

RouteGraph is intentionally not another CRUD application.

The central goal is to demonstrate how a graph database can be used as a **decision engine** for a real mobility-operations problem.

The project demonstrates:

- graph data modeling
- relationship traversal
- rule-based eligibility
- regulatory-aware route validation
- candidate filtering
- weighted ranking
- explainable decisions
- API design
- frontend integration
- business-oriented system design

The core principle is:

> **RouteGraph turns a complex network of mobility relationships into an explainable operational decision.**

---

# License

This project is developed as a technical assignment and demonstration project.
