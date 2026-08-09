# RouteGraph Architecture

## Overview

RouteGraph is a graph-based mobility eligibility and route intelligence engine.

The system combines a React + TypeScript frontend, a FastAPI backend, and CognoDB to evaluate whether drivers are eligible for a requested route and to recommend the strongest eligible driver for dispatch.

The core architectural idea is:

```text
Ride Request
     │
     ▼
Graph-Based Eligibility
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

---

# System Architecture

```text
┌─────────────────────────────────────────────┐
│                  Dispatcher                 │
│                                             │
│              React + TypeScript             │
│                                             │
│  • Ride request                             │
│  • Candidate list                           │
│  • Eligibility status                       │
│  • Dispatch recommendation                  │
│  • Decision explanation                     │
└──────────────────────┬──────────────────────┘
                       │
                       │ HTTP / JSON
                       ▼
┌─────────────────────────────────────────────┐
│                   FastAPI                   │
│                  API Layer                  │
│                                             │
│  POST /api/v1/eligibility/drivers           │
│  POST /api/v1/eligibility/driver            │
│  POST /api/v1/eligibility/dispatch          │
└──────────────────────┬──────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────┐
│              Application Services            │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │       Eligibility Service              │  │
│  │                                       │  │
│  │  • Driver availability                │  │
│  │  • Route permission                   │  │
│  │  • Permit validation                  │  │
│  │  • Vehicle validation                 │  │
│  │  • Eligibility explanation            │  │
│  └───────────────────────────────────────┘  │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │          Dispatch Service              │  │
│  │                                       │  │
│  │  • Candidate discovery                │  │
│  │  • Eligibility filtering              │  │
│  │  • Dispatch scoring                   │  │
│  │  • Candidate ranking                  │  │
│  │  • Recommendation                     │  │
│  └───────────────────────────────────────┘  │
└──────────────────────┬──────────────────────┘
                       │
                       │ Cypher
                       ▼
┌─────────────────────────────────────────────┐
│                  CognoDB                    │
│              Graph Database                 │
│                                             │
│  Drivers                                    │
│  Vehicles                                   │
│  Vehicle Classes                            │
│  Operators                                  │
│  Permits                                    │
│  Locations                                  │
│  Regions                                    │
│  Rules                                      │
└─────────────────────────────────────────────┘
```

---

# Core Components

## 1. Frontend

The frontend provides the dispatcher-facing interface.

### Technology

- React
- TypeScript
- Vite
- Lucide React

### Responsibilities

The frontend is responsible for:

- submitting a ride request
- displaying available candidates
- displaying eligible candidates
- displaying rejected candidates
- showing the recommended driver
- displaying dispatch scores
- displaying eligibility and rejection reasons

The frontend does not contain the core eligibility rules.

Those decisions are made by the backend decision engine.

---

# 2. FastAPI API Layer

FastAPI exposes the decision engine through HTTP APIs.

The API layer is responsible for:

- validating incoming requests
- invoking application services
- returning structured JSON responses
- translating service failures into HTTP responses

The API does not directly implement the graph traversal logic.

Instead:

```text
HTTP Request
     │
     ▼
FastAPI Router
     │
     ▼
Application Service
     │
     ▼
Graph Query
```

---

# 3. Eligibility Service

The Eligibility Service determines whether an individual driver can serve a particular route.

It evaluates relationships between:

```text
Driver
   │
   ├── Vehicle
   │      │
   │      └── Vehicle Class
   │
   └── Operator
          │
          └── Permit
                 │
                 └── Region
```

The service produces an explainable eligibility decision.

For example:

```text
Eligible:
    Route permitted
    Vehicle permitted
```

or:

```text
Not eligible:
    Required permit does not cover the route
```

---

# 4. Dispatch Service

The Dispatch Service operates at the candidate-pool level.

Its responsibilities are:

1. Find available drivers.
2. Evaluate route eligibility.
3. Evaluate vehicle eligibility.
4. Remove or mark ineligible candidates.
5. Calculate dispatch scores.
6. Rank eligible candidates.
7. Recommend the highest-ranked eligible driver.

The dispatch service therefore builds on top of the eligibility engine.

```text
Available Drivers
        │
        ▼
Eligibility Evaluation
        │
        ├───────────────┐
        │               │
        ▼               ▼
    Eligible        Ineligible
        │               │
        ▼               ▼
    Score          Explain Reason
        │
        ▼
    Rank
        │
        ▼
Recommendation
```

---

# 5. CognoDB

CognoDB acts as the graph database for RouteGraph.

The graph represents the entities and relationships required to make mobility eligibility decisions.

The system stores entities such as:

```text
Driver
Vehicle
VehicleClass
Operator
Permit
Location
Region
Rule
```

The application accesses the graph using Cypher queries through the Neo4j-compatible Python driver.

---

# Graph Model

The core data model is relationship-oriented.

A simplified representation is:

```text
                         ┌──────────────┐
                         │    Driver    │
                         └──────┬───────┘
                                │
                         drives │
                                ▼
                         ┌──────────────┐
                         │   Vehicle    │
                         └──────┬───────┘
                                │
                         class  │
                                ▼
                       ┌─────────────────┐
                       │  VehicleClass   │
                       └─────────────────┘


                         ┌──────────────┐
                         │    Driver    │
                         └──────┬───────┘
                                │
                       works for│
                                ▼
                         ┌──────────────┐
                         │   Operator   │
                         └──────┬───────┘
                                │
                          holds │
                                ▼
                         ┌──────────────┐
                         │    Permit    │
                         └──────┬───────┘
                                │
                        valid in│
                                ▼
                         ┌──────────────┐
                         │    Region    │
                         └──────────────┘
```

Locations provide the geographic entry points used to resolve the route.

```text
Pickup Location
       │
       ▼
    Region

Dropoff Location
       │
       ▼
    Region
```

These relationships allow the eligibility engine to reason about the complete operational context of a trip.

---

# Request Flow

A dispatch request moves through the system as follows:

```text
┌─────────────────────┐
│    Ride Request     │
│                     │
│ Pickup              │
│ Destination         │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Resolve Locations  │
│      & Regions      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Determine Geographic│
│    Relationship     │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Interstate /        │
│ Regional Check      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Find Available      │
│ Drivers             │
└──────────┬──────────┘
           │
           ▼
┌──────────────────────────────────┐
│ Graph Relationship Traversal     │
│                                  │
│ Driver                           │
│   → Vehicle                      │
│   → Vehicle Class                │
│   → Operator                     │
│   → Permit                       │
│   → Region                       │
└──────────┬───────────────────────┘
           │
           ▼
┌─────────────────────┐
│ Route Eligibility   │
│ Evaluation          │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Vehicle Eligibility │
│ Evaluation          │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Candidate Filtering │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Dispatch Scoring    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Candidate Ranking   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Recommended Driver  │
└─────────────────────┘
```

---

# Why a Graph Database?

The primary reason for using a graph database is that the decision depends heavily on relationships.

The engine does not simply ask:

```text
"Does this driver exist?"
```

It asks:

```text
Can this driver
    │
    ├── use this vehicle
    │
    ├── use this vehicle class
    │
    ├── operate under this operator
    │
    ├── use this permit
    │
    └── legally serve this region?
```

The answer is determined by traversing connected entities.

For example:

```text
Driver
   │
   ▼
Operator
   │
   ▼
Permit
   │
   ▼
Permitted Region
```

At the same time:

```text
Driver
   │
   ▼
Vehicle
   │
   ▼
Vehicle Class
```

And the requested trip provides:

```text
Pickup
   │
   ▼
Pickup Region

Destination
   │
   ▼
Destination Region
```

The eligibility decision combines these relationships.

This makes the graph a natural representation of the problem domain.

---

# Decision Model

The basic eligibility model is:

```text
Driver Available
        AND
Route Permitted
        AND
Vehicle Permitted
        AND
Required Regional Conditions Satisfied
```

Therefore:

```text
Eligible =
    available
    AND route_permitted
    AND vehicle_permitted
```

For interstate trips, regional coverage becomes particularly important.

Conceptually:

```text
Pickup Region Permitted
        AND
Destination Region Permitted
        AND
Vehicle Class Permitted
```

If any required condition fails, the candidate is not eligible.

---

# Eligibility Decision

A candidate can produce a decision such as:

```text
Driver: Sameer Khan

Available:          true
Interstate:         true
Pickup Permitted:   true
Dropoff Permitted:  false
Vehicle Permitted:  true
Route Permitted:    false

Eligible:           false

Reason:
Required permit does not cover the route.
```

This is important because the system provides both:

```text
Decision
```

and:

```text
Reason
```

rather than returning only a Boolean value.

---

# Dispatch Ranking

Eligibility is evaluated before ranking.

The decision pipeline is:

```text
Available
    │
    ▼
Eligible
    │
    ▼
Score
    │
    ▼
Rank
    │
    ▼
Recommend
```

An ineligible driver should therefore never be selected merely because they have a high rating.

---

# Dispatch Score

The current implementation uses a simple demonstrative weighted heuristic:

```text
Dispatch Score =
    rating × 20
    +
    acceptance_rate × 30
    +
    completed_rides / 100
```

The purpose of this score is to demonstrate the candidate-ranking stage of the system.

It is intentionally not presented as a production optimization algorithm.

For example, a candidate's score may be influenced by:

```text
Rating
Acceptance Rate
Completed Rides
```

which are combined into a single ranking value.

---

# Production Dispatch Model

A production dispatch engine could extend the score with additional operational signals.

Potential inputs include:

- driver proximity
- estimated time of arrival
- traffic conditions
- current demand
- vehicle capacity
- vehicle type
- driver preferences
- ride price
- historical route performance
- cancellation probability
- driver workload
- dynamic regulatory conditions

The architecture allows these signals to be incorporated into the ranking layer without changing the fundamental eligibility model.

A more advanced production pipeline could become:

```text
                    Ride Request
                         │
                         ▼
                 Route Intelligence
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
   Eligibility          ETA            Demand
        │                │                │
        └────────────────┼────────────────┘
                         │
                         ▼
                 Candidate Scoring
                         │
                         ▼
                 Candidate Ranking
                         │
                         ▼
                  Recommendation
```

---

# Explainability

Explainability is a core part of the architecture.

The engine should be able to answer two questions:

### Why was this driver selected?

For example:

```text
Eligible route
Eligible vehicle
High dispatch score
```

### Why was this driver rejected?

For example:

```text
Required permit does not cover the route.
```

This is particularly valuable for mobility systems operating across regulatory or geographic boundaries.

---

# API Architecture

The API layer exposes the decision engine through REST endpoints.

```text
                    FastAPI
                       │
          ┌────────────┼────────────┐
          │            │            │
          ▼            ▼            ▼
     /drivers       /driver      /dispatch
          │            │            │
          ▼            ▼            ▼
     Candidate      Single       Dispatch
     Eligibility   Eligibility   Recommendation
```

## Driver Pool Eligibility

```http
POST /api/v1/eligibility/drivers
```

Evaluates available drivers for a requested route.

---

## Individual Driver Eligibility

```http
POST /api/v1/eligibility/driver
```

Evaluates one specific driver against a requested route.

---

## Dispatch Recommendation

```http
POST /api/v1/eligibility/dispatch
```

Evaluates the available driver pool, filters ineligible candidates, ranks eligible candidates, and returns the recommended driver.

---

# Example Decision

For:

```text
Pickup:
Kasaragod Central

Destination:
Mangalore Central
```

The engine determines:

```text
Pickup State:  Kerala
Dropoff State: Karnataka

Interstate:    true
```

The available pool contains:

```text
4 available candidates
```

After eligibility evaluation:

```text
3 eligible candidates
1 ineligible candidate
```

The highest-ranked eligible candidate is:

```text
Arjun Nair
```

with:

```text
Dispatch Score: 145.2
```

Another candidate:

```text
Sameer Khan
```

is rejected because:

```text
Route Permitted: false
```

with the explanation:

```text
Required permit does not cover the route.
```

---

# Architectural Principles

## 1. Eligibility Before Optimization

The system first determines whether a driver **can** serve a route.

Only then does it determine which eligible driver **should** serve it.

```text
Can Serve?
    │
    ▼
Should Serve?
```

---

## 2. Relationship-Aware Decisions

The decision is based on relationships between multiple domain entities rather than a single driver's attributes.

---

## 3. Explainable Decisions

Every important eligibility decision should be understandable to the operator.

---

## 4. Separation of Responsibilities

The architecture separates:

```text
Frontend
    ↓
API
    ↓
Application Services
    ↓
Graph Queries
    ↓
Graph Database
```

The frontend is responsible for presentation.

The API is responsible for request handling.

The services are responsible for business decisions.

Cypher is responsible for graph traversal.

CognoDB is responsible for storing the connected domain model.

---

## 5. Extensible Decision Engine

The current system focuses on the core eligibility and dispatch problem.

Additional decision signals can be introduced later without replacing the fundamental graph model.

---

# Architectural Summary

RouteGraph can be summarized as:

```text
┌────────────────────────────────────────────┐
│                Ride Request                │
└──────────────────────┬─────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────┐
│             Geographic Context             │
│                                            │
│        Pickup → Region                     │
│        Dropoff → Region                    │
└──────────────────────┬─────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────┐
│             Graph Traversal               │
│                                            │
│ Driver → Vehicle → Vehicle Class          │
│ Driver → Operator → Permit → Region       │
└──────────────────────┬─────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────┐
│              Eligibility                  │
│                                            │
│ Route Permission                           │
│ Vehicle Permission                         │
│ Regional Permission                        │
│ Driver Availability                        │
└──────────────────────┬─────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────┐
│               Ranking                     │
│                                            │
│       Dispatch Score                      │
└──────────────────────┬─────────────────────┘
                       │
                       ▼
┌────────────────────────────────────────────┐
│       Explainable Recommendation          │
│                                            │
│          Best Eligible Driver              │
└────────────────────────────────────────────┘
```

The central architectural principle is:

> **RouteGraph turns a connected network of mobility entities, geographic relationships, and operational permissions into an explainable dispatch decision.**
