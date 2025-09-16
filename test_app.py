import pytest
import json
from app import app, drones, DroneModel, DroneState

@pytest.fixture
def client():
    """Create a test client for the Flask application."""
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

@pytest.fixture
def setup_data():
    """Clear drones data before each test."""
    drones.clear()

def test_health_check(client):
    """Test the health check endpoint."""
    response = client.get('/health')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['status'] == 'healthy'

def test_register_drone(client, setup_data):
    """Test drone registration."""
    drone_data = {
        'serial_number': 'DRONE001',
        'model': 'Lightweight',
        'weight_limit': 100.0,
        'battery_capacity': 80.0
    }
    
    response = client.post('/api/drones', 
                          data=json.dumps(drone_data), 
                          content_type='application/json')
    
    assert response.status_code == 201
    data = json.loads(response.data)
    assert data['serial_number'] == 'DRONE001'
    assert data['model'] == 'Lightweight'
    assert data['state'] == 'IDLE'

def test_register_duplicate_drone(client, setup_data):
    """Test registering a drone with duplicate serial number."""
    drone_data = {
        'serial_number': 'DRONE001',
        'model': 'Lightweight',
        'weight_limit': 100.0,
        'battery_capacity': 80.0
    }
    
    # Register first drone
    client.post('/api/drones', 
                data=json.dumps(drone_data), 
                content_type='application/json')
    
    # Try to register duplicate
    response = client.post('/api/drones', 
                          data=json.dumps(drone_data), 
                          content_type='application/json')
    
    assert response.status_code == 400
    data = json.loads(response.data)
    assert 'already exists' in data['error']

def test_load_drone_with_medications(client, setup_data):
    """Test loading a drone with medications."""
    # First register a drone
    drone_data = {
        'serial_number': 'DRONE002',
        'model': 'Middleweight',
        'weight_limit': 200.0,
        'battery_capacity': 90.0
    }
    
    client.post('/api/drones', 
                data=json.dumps(drone_data), 
                content_type='application/json')
    
    # Load medications
    medication_data = {
        'medications': [
            {
                'name': 'Medicine_A',
                'weight': 50.0,
                'code': 'MED001',
                'image_url': 'http://example.com/med1.jpg'
            },
            {
                'name': 'Medicine_B',
                'weight': 30.0,
                'code': 'MED002'
            }
        ]
    }
    
    response = client.post('/api/drones/DRONE002/load',
                          data=json.dumps(medication_data),
                          content_type='application/json')
    
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['state'] == 'LOADED'
    assert data['loaded_medications'] == 2
    assert data['current_weight'] == 80.0

def test_check_drone_medications(client, setup_data):
    """Test checking loaded medications for a drone."""
    # Register and load a drone
    drone_data = {
        'serial_number': 'DRONE003',
        'model': 'Heavyweight',
        'weight_limit': 500.0,
        'battery_capacity': 100.0
    }
    
    client.post('/api/drones', 
                data=json.dumps(drone_data), 
                content_type='application/json')
    
    medication_data = {
        'medications': [
            {
                'name': 'Medicine_C',
                'weight': 75.0,
                'code': 'MED003'
            }
        ]
    }
    
    client.post('/api/drones/DRONE003/load',
                data=json.dumps(medication_data),
                content_type='application/json')
    
    # Check medications
    response = client.get('/api/drones/DRONE003/medications')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert len(data['medications']) == 1
    assert data['medications'][0]['name'] == 'Medicine_C'
    assert data['total_weight'] == 75.0

def test_check_available_drones(client, setup_data):
    """Test checking available drones for loading."""
    # Register multiple drones
    drones_data = [
        {
            'serial_number': 'DRONE004',
            'model': 'Lightweight',
            'weight_limit': 100.0,
            'battery_capacity': 90.0  # Available
        },
        {
            'serial_number': 'DRONE005',
            'model': 'Middleweight',
            'weight_limit': 200.0,
            'battery_capacity': 20.0  # Not available (low battery)
        }
    ]
    
    for drone_data in drones_data:
        client.post('/api/drones', 
                    data=json.dumps(drone_data), 
                    content_type='application/json')
    
    response = client.get('/api/drones/available')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['count'] == 1  # Only one drone available
    assert data['available_drones'][0]['serial_number'] == 'DRONE004'

def test_check_drone_battery(client, setup_data):
    """Test checking drone battery level."""
    drone_data = {
        'serial_number': 'DRONE006',
        'model': 'Cruiserweight',
        'weight_limit': 300.0,
        'battery_capacity': 65.0
    }
    
    client.post('/api/drones', 
                data=json.dumps(drone_data), 
                content_type='application/json')
    
    response = client.get('/api/drones/DRONE006/battery')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['battery_capacity'] == 65.0
    assert data['drone_id'] == 'DRONE006'

def test_load_drone_low_battery(client, setup_data):
    """Test loading a drone with low battery."""
    drone_data = {
        'serial_number': 'DRONE007',
        'model': 'Lightweight',
        'weight_limit': 100.0,
        'battery_capacity': 20.0  # Below 25% threshold
    }
    
    client.post('/api/drones', 
                data=json.dumps(drone_data), 
                content_type='application/json')
    
    medication_data = {
        'medications': [
            {
                'name': 'Medicine_D',
                'weight': 50.0,
                'code': 'MED004'
            }
        ]
    }
    
    response = client.post('/api/drones/DRONE007/load',
                          data=json.dumps(medication_data),
                          content_type='application/json')
    
    assert response.status_code == 400
    data = json.loads(response.data)
    assert 'battery level is below 25%' in data['error']