-- Initialize some sample data for testing

-- Insert sample drones
INSERT INTO drones (serial_number, model, weight_limit, battery_capacity, state) VALUES
('DRONE_001', 'LIGHTWEIGHT', 125.0, 85, 'IDLE'),
('DRONE_002', 'MIDDLEWEIGHT', 250.0, 90, 'IDLE'),
('DRONE_003', 'CRUISERWEIGHT', 375.0, 95, 'IDLE'),
('DRONE_004', 'HEAVYWEIGHT', 500.0, 80, 'IDLE'),
('DRONE_005', 'LIGHTWEIGHT', 125.0, 75, 'IDLE');

-- Insert sample medications
INSERT INTO medications (name, weight, code, image_data) VALUES
('Paracetamol_500mg', 25.5, 'PARA_500_001', 'medications/medi_1.jpeg'),
('Ibuprofen_400mg', 30.0, 'IBU_400_001', 'medications/Medi_2.jpeg'),
('Aspirin_325mg', 20.0, 'ASP_325_001', 'medications/Medi_3.jpeg'),
('Amoxicillin_500mg', 45.0, 'AMOX_500_001', 'medications/Medi_4.jpeg'),
('Omeprazole_20mg', 15.0, 'OMEP_20_001', 'medications/Medi _5.jpeg');

-- Load some drones with medications for testing (medications will be assigned via API)
-- UPDATE medications SET drone_id = 1 WHERE code IN ('PARA_500_001', 'IBU_400_001');
-- UPDATE drones SET state = 'LOADED' WHERE id = 1;

-- UPDATE medications SET drone_id = 2 WHERE code IN ('ASP_325_001');
-- UPDATE drones SET state = 'LOADED' WHERE id = 2;