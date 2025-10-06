# Drone Dispatch System

A REST API service that allows clients to communicate with drones for dispatch control. This system provides comprehensive drone management capabilities including registration, loading, and monitoring.

## Features

- **Drone Registration**: Register new drones with specifications
- **Medication Loading**: Load drones with medication items
- **Inventory Check**: Check loaded medication items for any drone
- **Availability Check**: Find available drones for loading
- **Battery Monitoring**: Monitor drone battery levels

## API Endpoints

### 1. Register a Drone
- **POST** `/api/drones`
- **Description**: Register a new drone in the system
- **Request Body**:
```json
{
  "serial_number": "DRONE001",
  "model": "Lightweight",
  "weight_limit": 100.0,
  "battery_capacity": 85.0
}
```
- **Response**: Drone details with current state

### 2. Load Drone with Medications
- **POST** `/api/drones/{drone_id}/load`
- **Description**: Load a drone with medication items
- **Request Body**:
```json
{
  "medications": [
    {
      "name": "Medicine_A",
      "weight": 50.0,
      "code": "MED001",
      "image_url": "http://example.com/med1.jpg"
    }
  ]
}
```
- **Response**: Loading confirmation with weight details

### 3. Check Loaded Medications
- **GET** `/api/drones/{drone_id}/medications`
- **Description**: Get all medications loaded on a specific drone
- **Response**: List of medications with details

### 4. Check Available Drones
- **GET** `/api/drones/available`
- **Description**: Get all drones available for loading
- **Response**: List of available drones with capacity information

### 5. Check Drone Battery Level
- **GET** `/api/drones/{drone_id}/battery`
- **Description**: Check battery level of a specific drone
- **Response**: Battery capacity and drone state

### 6. Health Check
- **GET** `/health`
- **Description**: Service health check endpoint

## Business Rules

1. **Drone Models**: Lightweight, Middleweight, Cruiserweight, Heavyweight
2. **Weight Limits**: Maximum 500g per drone
3. **Battery Requirements**: Minimum 25% battery level for loading operations
4. **Drone States**: IDLE, LOADING, LOADED, DELIVERING, DELIVERED, RETURNING
5. **Medication Validation**: 
   - Name: Only letters, numbers, hyphens, and underscores
   - Code: Only uppercase letters, numbers, and underscores
   - Weight: Must be positive

## Quick Start

1. **Install Dependencies**:
```bash
pip install -r requirements.txt
```

2. **Run Tests**:
```bash
python -m pytest test_app.py -v
```

3. **Start the Server**:
```bash
python app.py
```

4. **Alternative - Use Run Script**:
```bash
./run.sh
```

The API will be available at `http://localhost:5000`

## Example Usage

```bash
# Register a drone
curl -X POST http://localhost:5000/api/drones \
  -H "Content-Type: application/json" \
  -d '{
    "serial_number": "DRONE001",
    "model": "Lightweight",
    "weight_limit": 100.0,
    "battery_capacity": 85.0
  }'

# Load medications
curl -X POST http://localhost:5000/api/drones/DRONE001/load \
  -H "Content-Type: application/json" \
  -d '{
    "medications": [
      {
        "name": "Medicine_A",
        "weight": 50.0,
        "code": "MED001"
      }
    ]
  }'

# Check loaded medications
curl -X GET http://localhost:5000/api/drones/DRONE001/medications

# Check available drones
curl -X GET http://localhost:5000/api/drones/available

# Check battery level
curl -X GET http://localhost:5000/api/drones/DRONE001/battery
```

## Architecture

- **Framework**: Flask with Flask-RESTful
- **Validation**: Marshmallow schemas
- **Storage**: In-memory (for demonstration)
- **Testing**: pytest

## Error Handling

The API provides comprehensive error handling with appropriate HTTP status codes:
- 400: Bad Request (validation errors)
- 404: Not Found (drone not found)
- 201: Created (successful registration)
- 200: OK (successful operations)

## Testing

The system includes comprehensive tests covering:
- Drone registration and validation
- Medication loading with weight constraints
- Battery level validation
- Available drone filtering
- Error scenarios

Run tests with: `python -m pytest test_app.py -v`
