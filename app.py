from flask import Flask, request, jsonify
from flask_restful import Api, Resource
from marshmallow import Schema, fields, ValidationError
from datetime import datetime
from enum import Enum
from typing import Dict, List, Optional
import uuid

app = Flask(__name__)
api = Api(app)

# Enums for drone states and models
class DroneModel(Enum):
    LIGHTWEIGHT = "Lightweight"
    MIDDLEWEIGHT = "Middleweight"
    CRUISERWEIGHT = "Cruiserweight"
    HEAVYWEIGHT = "Heavyweight"

class DroneState(Enum):
    IDLE = "IDLE"
    LOADING = "LOADING"
    LOADED = "LOADED"
    DELIVERING = "DELIVERING"
    DELIVERED = "DELIVERED"
    RETURNING = "RETURNING"

# Data models
class Medication:
    def __init__(self, name: str, weight: float, code: str, image_url: str = None):
        self.name = name
        self.weight = weight
        self.code = code
        self.image_url = image_url

class Drone:
    def __init__(self, serial_number: str, model: DroneModel, weight_limit: float, battery_capacity: float):
        self.serial_number = serial_number
        self.model = model
        self.weight_limit = weight_limit
        self.battery_capacity = battery_capacity
        self.state = DroneState.IDLE
        self.medications: List[Medication] = []
        
    def get_current_weight(self) -> float:
        return sum(med.weight for med in self.medications)
    
    def can_load_medication(self, medication: Medication) -> bool:
        return (self.get_current_weight() + medication.weight <= self.weight_limit and
                self.battery_capacity >= 25 and  # Minimum 25% battery for loading
                self.state in [DroneState.IDLE, DroneState.LOADING])

# In-memory storage
drones: Dict[str, Drone] = {}

# Validation schemas
class MedicationSchema(Schema):
    name = fields.Str(required=True, validate=lambda x: x and x.replace('_', '').replace('-', '').isalnum())
    weight = fields.Float(required=True, validate=lambda x: x > 0)
    code = fields.Str(required=True, validate=lambda x: x and x.isupper() and '_' not in x.replace('_', '') and x.replace('_', '').isalnum())
    image_url = fields.Str(load_default=None)

class DroneRegistrationSchema(Schema):
    serial_number = fields.Str(required=True, validate=lambda x: len(x) <= 100)
    model = fields.Str(required=True, validate=lambda x: x in [m.value for m in DroneModel])
    weight_limit = fields.Float(required=True, validate=lambda x: 0 < x <= 500)
    battery_capacity = fields.Float(required=True, validate=lambda x: 0 <= x <= 100)

class LoadMedicationSchema(Schema):
    medications = fields.List(fields.Nested(MedicationSchema), required=True, validate=lambda x: len(x) > 0)

# API Resources
class DroneRegistration(Resource):
    def post(self):
        """Register a new drone"""
        schema = DroneRegistrationSchema()
        try:
            data = schema.load(request.json)
        except ValidationError as e:
            return {'error': 'Validation failed', 'messages': e.messages}, 400
        
        serial_number = data['serial_number']
        if serial_number in drones:
            return {'error': 'Drone with this serial number already exists'}, 400
        
        drone = Drone(
            serial_number=serial_number,
            model=DroneModel(data['model']),
            weight_limit=data['weight_limit'],
            battery_capacity=data['battery_capacity']
        )
        
        drones[serial_number] = drone
        
        return {
            'serial_number': drone.serial_number,
            'model': drone.model.value,
            'weight_limit': drone.weight_limit,
            'battery_capacity': drone.battery_capacity,
            'state': drone.state.value,
            'current_weight': drone.get_current_weight()
        }, 201

class DroneLoader(Resource):
    def post(self, drone_id):
        """Load a drone with medication items"""
        if drone_id not in drones:
            return {'error': 'Drone not found'}, 404
        
        drone = drones[drone_id]
        
        schema = LoadMedicationSchema()
        try:
            data = schema.load(request.json)
        except ValidationError as e:
            return {'error': 'Validation failed', 'messages': e.messages}, 400
        
        # Check if drone can be loaded
        if drone.battery_capacity < 25:
            return {'error': 'Drone battery level is below 25%, cannot load'}, 400
        
        if drone.state not in [DroneState.IDLE, DroneState.LOADING]:
            return {'error': f'Drone is in {drone.state.value} state and cannot be loaded'}, 400
        
        medications = []
        total_weight = drone.get_current_weight()
        
        for med_data in data['medications']:
            medication = Medication(
                name=med_data['name'],
                weight=med_data['weight'],
                code=med_data['code'],
                image_url=med_data.get('image_url')
            )
            
            if total_weight + medication.weight > drone.weight_limit:
                return {'error': f'Adding medication {medication.name} would exceed weight limit'}, 400
            
            medications.append(medication)
            total_weight += medication.weight
        
        # Add medications to drone
        drone.medications.extend(medications)
        drone.state = DroneState.LOADED if total_weight > 0 else DroneState.IDLE
        
        return {
            'drone_id': drone.serial_number,
            'state': drone.state.value,
            'loaded_medications': len(drone.medications),
            'current_weight': drone.get_current_weight(),
            'weight_limit': drone.weight_limit
        }, 200

class DroneMedications(Resource):
    def get(self, drone_id):
        """Check loaded medication items for a given drone"""
        if drone_id not in drones:
            return {'error': 'Drone not found'}, 404
        
        drone = drones[drone_id]
        
        medications = []
        for med in drone.medications:
            medications.append({
                'name': med.name,
                'weight': med.weight,
                'code': med.code,
                'image_url': med.image_url
            })
        
        return {
            'drone_id': drone.serial_number,
            'state': drone.state.value,
            'medications': medications,
            'total_weight': drone.get_current_weight(),
            'weight_limit': drone.weight_limit
        }, 200

class AvailableDrones(Resource):
    def get(self):
        """Check available drones for loading"""
        available_drones = []
        
        for drone in drones.values():
            if (drone.state in [DroneState.IDLE, DroneState.LOADING] and 
                drone.battery_capacity >= 25):
                available_drones.append({
                    'serial_number': drone.serial_number,
                    'model': drone.model.value,
                    'battery_capacity': drone.battery_capacity,
                    'weight_limit': drone.weight_limit,
                    'current_weight': drone.get_current_weight(),
                    'available_weight': drone.weight_limit - drone.get_current_weight(),
                    'state': drone.state.value
                })
        
        return {
            'available_drones': available_drones,
            'count': len(available_drones)
        }, 200

class DroneBattery(Resource):
    def get(self, drone_id):
        """Check drone battery level for a given drone"""
        if drone_id not in drones:
            return {'error': 'Drone not found'}, 404
        
        drone = drones[drone_id]
        
        return {
            'drone_id': drone.serial_number,
            'battery_capacity': drone.battery_capacity,
            'state': drone.state.value
        }, 200

# Register API routes
api.add_resource(DroneRegistration, '/api/drones')
api.add_resource(DroneLoader, '/api/drones/<string:drone_id>/load')
api.add_resource(DroneMedications, '/api/drones/<string:drone_id>/medications')
api.add_resource(AvailableDrones, '/api/drones/available')
api.add_resource(DroneBattery, '/api/drones/<string:drone_id>/battery')

# Health check endpoint
@app.route('/health')
def health_check():
    return {'status': 'healthy', 'service': 'drone-dispatch-api'}, 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)