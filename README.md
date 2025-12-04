# Practical Drones Management System

A comprehensive drone fleet management system built for medication delivery, developed as part of ZB Bank technical interview assessment. The system enables registration, management, and monitoring of drones used for delivering medications.

## 🎯 Project Overview

This application provides a complete solution for managing a fleet of drones that can be loaded with medications and dispatched for delivery. The system includes real-time monitoring, state management, and battery tracking capabilities.

## 🏗️ Architecture

The project follows a microservices architecture with:

- **Backend**: Spring Boot REST API with H2 database and Kafka messaging
- **Frontend**: React.js application with Material-UI components
- **Messaging**: Apache Kafka for real-time drone monitoring
- **Database**: H2 in-memory database (configurable for MySQL)
- **Containerization**: Docker support for both services

## 📁 Project Structure

```
├── Backend/                    # Spring Boot API service
│   ├── src/main/java/
│   │   ├── controller/         # REST controllers
│   │   ├── service/           # Business logic
│   │   ├── model/             # JPA entities
│   │   ├── repository/        # Data access layer
│   │   ├── dto/              # Data transfer objects
│   │   ├── kafka/            # Kafka consumers
│   │   └── config/           # Configuration classes
│   ├── src/main/resources/
│   │   ├── application.yml   # Application configuration
│   │   └── data.sql          # Sample data
│   ├── pom.xml               # Maven dependencies
│   └── Dockerfile            # Backend containerization
├── Frontend/                  # React.js client application
│   ├── src/
│   │   ├── components/       # Reusable React components
│   │   ├── pages/           # Main application pages
│   │   ├── hooks/           # Custom React hooks
│   │   ├── api/             # API integration
│   │   └── theme/           # Material-UI theming
│   ├── public/              # Static assets
│   ├── package.json         # NPM dependencies
│   └── Dockerfile           # Frontend containerization
└── README.md               # This documentation
```

## 🚁 Core Features

### Drone Management
- **Registration**: Register new drones with serial numbers, models, and specifications
- **Fleet Overview**: View all drones with their current status and battery levels
- **State Management**: Track drone states (IDLE, LOADING, LOADED, DELIVERING, etc.)
- **Model Support**: Four drone models with different weight capacities:
  - Lightweight: 125g max
  - Middleweight: 250g max  
  - Cruiserweight: 375g max
  - Heavyweight: 500g max

### Medication Management
- **Medication Loading**: Load multiple medications onto available drones
- **Weight Validation**: Ensure total medication weight doesn't exceed drone capacity
- **Image Support**: Store medication images with proper naming conventions
- **Inventory Tracking**: Track loaded medications per drone

### Real-time Monitoring
- **Battery Monitoring**: Continuous battery level tracking with low-battery alerts
- **State Transitions**: Real-time updates of drone operational states
- **Kafka Integration**: Event-driven architecture for monitoring and notifications
- **Health Checks**: System health monitoring through Spring Actuator

## 🛠️ Technology Stack

### Backend Technologies
- **Java 11**: Programming language
- **Spring Boot 2.7.0**: Application framework
- **Spring Data JPA**: Data persistence
- **Spring Kafka**: Message streaming
- **H2 Database**: In-memory database (development)
- **MySQL**: Production database support
- **Maven**: Dependency management
- **Swagger/OpenAPI**: API documentation
- **Docker**: Containerization

### Frontend Technologies
- **React 19.1.1**: UI framework
- **Material-UI**: Component library
- **React Router**: Client-side routing
- **Axios**: HTTP client (via API layer)
- **Node.js 18**: Runtime environment
- **NPM**: Package management

### Additional Tools
- **Apache Kafka**: Event streaming platform
- **Docker**: Container orchestration
- **JaCoCo**: Code coverage reporting
- **Spring Boot DevTools**: Development utilities

## 📋 API Endpoints

### Drone Operations
```http
POST   /api/drones/register              # Register new drone
GET    /api/drones                       # List all drones
GET    /api/drones/{serialNumber}        # Get specific drone
GET    /api/drones/available             # Get available drones
POST   /api/drones/{serial}/load         # Load medications
GET    /api/drones/{serial}/medications  # Get loaded medications
GET    /api/drones/{serial}/battery      # Get battery level
```

### Medication Operations
```http
POST   /api/medications                  # Add new medication
GET    /api/medications                  # List all medications
GET    /api/medications/{id}             # Get specific medication
POST   /api/medications/{id}/image       # Upload medication image
```

### Monitoring & Health
```http
GET    /api/health                       # Application health
GET    /api/metrics                      # System metrics
GET    /swagger-ui.html                  # API documentation
```

## 🔧 Configuration

### Database Configuration
- **Development**: H2 in-memory database
- **Production**: MySQL database support
- **Console**: H2 console available at `/h2-console`

### Kafka Configuration
- **Bootstrap Servers**: localhost:9092
- **Topics**: 
  - `drone-battery-topic`: Battery level updates
  - `drone-state-topic`: State change events
- **Consumer Groups**: Separate groups for battery and state monitoring

### Application Properties
- **Battery Low Threshold**: 25%
- **Battery Check Interval**: 60 seconds
- **Maximum Fleet Size**: 10 drones
- **Maximum Weight Limit**: 500g per drone

## 🚀 Getting Started

### Prerequisites
- Java 11 or higher
- Node.js 18 or higher
- Apache Kafka (for messaging features)
- Docker (optional, for containerization)

### Backend Setup
```bash
cd Backend
mvn clean install
mvn spring-boot:run
```
The API will be available at `http://localhost:8080/api`

### Frontend Setup
```bash
cd Frontend
npm install
npm start
```
The React app will be available at `http://localhost:3000`

### Docker Deployment
```bash
# Build and run backend
cd Backend
mvn clean package
docker build -t practical-drones-backend .
docker run -p 8080:8080 practical-drones-backend

# Build and run frontend
cd Frontend
docker build -t practical-drones-frontend .
docker run -p 80:80 practical-drones-frontend
```

## 🧪 Testing

### Backend Testing
```bash
cd Backend
mvn test                    # Run unit tests
mvn jacoco:report          # Generate coverage report
```

### Frontend Testing
```bash
cd Frontend
npm test                   # Run React tests
npm test -- --coverage    # Run with coverage
```

## 📊 Monitoring & Observability

- **Health Checks**: Available at `/actuator/health`
- **Metrics**: Prometheus metrics at `/actuator/metrics`
- **Swagger Documentation**: Interactive API docs at `/swagger-ui.html`
- **H2 Console**: Database console at `/h2-console`
- **Kafka Monitoring**: Real-time event streaming for drone status

## 🔍 Business Rules

1. **Battery Management**: Drones with battery < 25% cannot be loaded
2. **Weight Restrictions**: Total medication weight cannot exceed drone capacity
3. **State Transitions**: Enforced through `StateTransitionValidator`
4. **Serial Numbers**: Must be unique across the fleet
5. **Fleet Size**: Limited to 10 drones maximum
6. **Medication Names**: Only letters, numbers, underscore, and hyphen allowed

## 🚦 Drone States

- **IDLE**: Available for loading
- **LOADING**: Currently being loaded with medications
- **LOADED**: Ready for delivery
- **DELIVERING**: En route to destination
- **DELIVERED**: Successfully delivered medications
- **RETURNING**: Returning to base

## 📱 Frontend Features

- **Responsive Dashboard**: Material-UI responsive design
- **Real-time Updates**: Live drone status monitoring
- **Drone Registration Form**: User-friendly drone registration
- **Medication Loading**: Interactive loading interface
- **Error Handling**: Comprehensive error messages and validation

## 🔐 Security Considerations

- Input validation on all endpoints
- JPA entity validation
- File upload restrictions for medication images
- Environment-based configuration
- Docker security best practices

## 📈 Future Enhancements

- Authentication and authorization
- GPS tracking integration
- Advanced analytics dashboard
- Mobile application support
- Production database migration
- Load balancing and scaling
- Enhanced monitoring and alerting
