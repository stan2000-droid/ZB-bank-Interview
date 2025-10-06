#!/bin/bash

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Run tests
echo "Running tests..."
python -m pytest test_app.py -v

# Start the application
echo "Starting the drone dispatch API server..."
python app.py