# Neocloud — Java Spring Boot Cloud Resource Monitoring Dashboard

A full-stack cloud monitoring application with a **Java 21 + Spring Boot backend** that exposes REST APIs for EC2 inventory and CloudWatch CPU metrics, alongside a React dashboard.

**Backend:** Java · Spring Boot · Spring Security · JWT · AWS SDK · Maven  
**Frontend:** React · Vite · JavaScript · CSS  
**Data:** PostgreSQL  
**Cloud & deployment:** AWS EC2 · Amazon CloudWatch · Vercel · Railway

> The backend is the core service layer of this project. React provides the monitoring interface; Spring Boot handles API requests, authentication, and AWS integration.

## Live Demo

- **Dashboard:** https://neocloud-monitor.vercel.app
- **Backend health endpoint:** https://backend-production-ad9ec7b7.up.railway.app/api/health

The hosted dashboard may use clearly labelled sample metrics. Sample values are not live AWS telemetry.

## Key Features

- Java Spring Boot REST API for cloud resource monitoring
- EC2 instance inventory using the AWS SDK
- CloudWatch CPU utilization history integration
- JWT-based login and Spring Security configuration
- PostgreSQL configuration for application data
- React dashboard with resource and performance views
- Configurable demo mode for sample monitoring data
- Health-check endpoint for deployment monitoring

## Architecture

```text
React + Vite dashboard
        |
        | HTTP / JSON
        v
Java 21 + Spring Boot REST API
        |
        +---- Spring Security / JWT
        |
        +---- AWS SDK ---- EC2
        |              \-- CloudWatch
        |
        +---- PostgreSQL
```

## Technology Breakdown

| Layer | Technology | Responsibility |
|---|---|---|
| Backend | Java 21, Spring Boot | REST API and application logic |
| Security | Spring Security, JWT | Login and API security configuration |
| Cloud integration | AWS SDK for Java | EC2 inventory and CloudWatch metrics |
| Database | PostgreSQL | Persistent application data |
| Frontend | React, Vite, JavaScript, CSS | Dashboard interface and visualizations |
| Build | Maven, npm | Backend and frontend builds |
| Hosting | Railway, Vercel | Backend and frontend hosting |

## Run Locally

### Backend

Requirements: JDK 21, Maven, and PostgreSQL (or a configured database).

```bash
cd backend
mvn spring-boot:run
```

Backend: http://localhost:8080  
Health: http://localhost:8080/api/health

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Use the frontend environment variable below to point the UI to the backend:

```text
VITE_API_URL=http://localhost:8080/api
```

### Docker Compose (optional)

If you prefer running the services with Docker Compose:

```bash
docker compose up --build
```

## Demo Login

For the current demo implementation, `POST /api/auth/login` accepts:

```json
{"username":"admin","password":"admin123"}
```

This is a development-only demo credential. It must be replaced with database-backed user authentication before production use. Do not reuse this credential in a real environment.

## AWS Configuration

The AWS SDK uses the default AWS credential provider chain. Configure credentials through environment variables, AWS CLI configuration, or an IAM role attached to the runtime. Never commit AWS credentials.

```text
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=<your-key>
AWS_SECRET_ACCESS_KEY=<your-secret>
DEMO_MODE=false
JWT_SECRET=<strong-random-secret>
DB_URL=jdbc:postgresql://localhost:5432/cloud_monitor
DB_USERNAME=postgres
DB_PASSWORD=<password>
```

**Demo mode:** The service currently defaults to demo mode when `DEMO_MODE` is not set. In demo mode, displayed resource and performance values are sample data, not measurements retrieved from your AWS account. Set `DEMO_MODE=false` and configure valid AWS permissions to request live AWS data.

For least-privilege access, grant only the required EC2 describe and CloudWatch read permissions. Avoid using root account credentials.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Service health |
| POST | `/api/auth/login` | Generate JWT |
| GET | `/api/monitoring/instances` | List EC2 instances |
| GET | `/api/monitoring/instances/{id}/cpu?hours=3` | Retrieve CPU history |

## Production Considerations

- Replace the demo login with persistent, securely managed user accounts.
- Enforce authentication and role-based authorization on monitoring endpoints.
- Store secrets in the hosting provider's environment-variable manager.
- Configure restrictive CORS origins for the deployed frontend.
- Validate live AWS access and telemetry before presenting metrics as real.
- Set appropriate AWS budgets and monitor usage to avoid unexpected charges.

## License

MIT
