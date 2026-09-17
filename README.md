# Mera Pratinidhi

> **A civic-tech platform that helps citizens discover the representatives and constituencies relevant to their location in Delhi.**

Mera Pratinidhi is a phone-first civic information platform designed to make local political and administrative representation easier to understand.

Users can search for an address or use their current location to identify their relevant civic and electoral hierarchy:

**Location → MCD Ward → Assembly Constituency → Parliamentary Constituency → Representatives**

The platform currently supports **Delhi**.

---

## Overview

Understanding which elected representatives serve a particular location can be difficult because different levels of government use different constituencies and administrative boundaries.

Mera Pratinidhi brings these layers together into a single location-based experience.

Given a user's coordinates, the platform can determine:

- MCD Ward
- MCD Zone
- Councillor
- Delhi Assembly Constituency
- MLA
- Delhi Parliamentary Constituency
- MP

For locations outside an MCD ward but inside a supported Delhi Assembly constituency, the application gracefully falls back to the Assembly and Parliamentary levels.

---

## Features

### Location-Based Representative Discovery

- Use device GPS to determine the user's location.
- Search for a location or address.
- Convert addresses into coordinates through the geocoding service.
- Resolve coordinates against Delhi's civic and electoral boundaries.

### Delhi Civic Hierarchy

The current geographic model includes:

- **250 MCD wards**
- **12 MCD zones**
- **70 Delhi Assembly constituencies**
- **7 Delhi Parliamentary constituencies**

The system connects these geographic layers so that a single location can be resolved through the complete representative hierarchy.

### Representative Profiles

Each representative has a dedicated profile page containing available information such as:

- Name
- Representative type
- Political party
- Phone number
- Email
- Official website
- Constituency context
- Institutional office information
- Last verification timestamp

### Location-Aware MCD Handling

MCD ward information is shown when a location falls inside an MCD ward.

For locations that are not inside an MCD ward but are still inside a supported Assembly constituency, the platform displays the available Assembly and Parliamentary representation without creating a false MCD ward or councillor relationship.

### Data Validation

The backend uses spatial relationships and database mappings instead of relying only on text-based location matching.

The current database integrity checks validate:

- 250 wards
- 70 Assembly constituencies
- 7 Parliamentary constituencies
- 250 ward-representative relationships
- 70 Assembly-representative relationships
- 7 Parliamentary-representative relationships
- Correct representative types
- Duplicate relationship detection
- Ward → Assembly → Parliament mapping

---

## Tech Stack

### Frontend

- Next.js
- React
- TypeScript
- JavaScript
- CSS
- Next.js App Router

### Backend & Data

- Supabase
- PostgreSQL
- PostGIS
- Supabase RPC functions

### Geospatial

- GeoJSON
- PostGIS spatial queries
- Delhi MCD ward boundaries
- Delhi Assembly constituency boundaries
- Delhi Parliamentary constituency boundaries

### Geocoding

- Nominatim
- Exact MCD ward-name database lookup
- Delhi-specific result validation

### Development

- Node.js
- npm
- Git
- GitHub

---

## Architecture

```text
                    ┌─────────────────────┐
                    │       User          │
                    │ GPS / Address Search│
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Next.js Frontend  │
                    └──────────┬──────────┘
                               │
                ┌──────────────┴──────────────┐
                │                             │
                ▼                             ▼
      ┌──────────────────┐         ┌────────────────────┐
      │   /api/geocode   │         │ /api/representatives│
      └─────────┬────────┘         └──────────┬─────────┘
                │                             │
                ▼                             ▼
      ┌──────────────────┐         ┌────────────────────┐
      │ Nominatim /      │         │ Supabase RPC       │
      │ Ward Name Lookup │         │ get_representatives│
      └──────────────────┘         │ _by_location()     │
                                   └──────────┬─────────┘
                                              │
                                              ▼
                                   ┌────────────────────┐
                                   │ PostgreSQL +        │
                                   │ PostGIS              │
                                   └──────────┬─────────┘
                                              │
                          ┌───────────────────┼───────────────────┐
                          │                   │                   │
                          ▼                   ▼                   ▼
                     MCD Wards          Assembly             Parliament
                     250 wards          70 seats              7 seats
                          │                   │                   │
                          ▼                   ▼                   ▼
                     Councillor             MLA                  MP
