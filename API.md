# API Documentation

## Base URL
`http://localhost:5000`

## Authentication
No authentication required for this demonstration.

## Content Type
All requests should use `Content-Type: application/json`

## Endpoints

### POST /api/drones
Register a new drone.

**Request:**
```json
{
  "serial_number": "string (max 100 chars)",
  "model": "Lightweight|Middleweight|Cruiserweight|Heavyweight",
  "weight_limit": "number (0-500)",
  "battery_capacity": "number (0-100)"
}
```

**Response (201):**
```json
{
  "serial_number": "DRONE001",
  "model": "Lightweight",
  "weight_limit": 100.0,
  "battery_capacity": 85.0,
  "state": "IDLE",
  "current_weight": 0
}
```

### POST /api/drones/{drone_id}/load
Load medications onto a drone.

**Request:**
```json
{
  "medications": [
    {
      "name": "string (alphanumeric, -, _)",
      "weight": "number (positive)",
      "code": "string (uppercase, alphanumeric, _)",
      "image_url": "string (optional)"
    }
  ]
}
```

**Response (200):**
```json
{
  "drone_id": "DRONE001",
  "state": "LOADED",
  "loaded_medications": 2,
  "current_weight": 80.0,
  "weight_limit": 100.0
}
```

### GET /api/drones/{drone_id}/medications
Get medications loaded on a drone.

**Response (200):**
```json
{
  "drone_id": "DRONE001",
  "state": "LOADED",
  "medications": [
    {
      "name": "Medicine_A",
      "weight": 50.0,
      "code": "MED001",
      "image_url": "http://example.com/med1.jpg"
    }
  ],
  "total_weight": 50.0,
  "weight_limit": 100.0
}
```

### GET /api/drones/available
Get available drones for loading.

**Response (200):**
```json
{
  "available_drones": [
    {
      "serial_number": "DRONE002",
      "model": "Heavyweight",
      "battery_capacity": 95.0,
      "weight_limit": 500.0,
      "current_weight": 0,
      "available_weight": 500.0,
      "state": "IDLE"
    }
  ],
  "count": 1
}
```

### GET /api/drones/{drone_id}/battery
Check drone battery level.

**Response (200):**
```json
{
  "drone_id": "DRONE001",
  "battery_capacity": 85.0,
  "state": "LOADED"
}
```

### GET /health
Health check endpoint.

**Response (200):**
```json
{
  "status": "healthy",
  "service": "drone-dispatch-api"
}
```

## Error Responses

**400 Bad Request:**
```json
{
  "error": "Validation failed",
  "messages": {
    "field_name": ["Error message"]
  }
}
```

**404 Not Found:**
```json
{
  "error": "Drone not found"
}
```

## Business Rules

1. Drones can only be loaded if battery is >= 25%
2. Maximum weight per drone is defined by weight_limit (max 500g)
3. Drone states: IDLE, LOADING, LOADED, DELIVERING, DELIVERED, RETURNING
4. Only IDLE and LOADING drones can be loaded with medications
5. Medication names: letters, numbers, hyphens, underscores only
6. Medication codes: uppercase letters, numbers, underscores only