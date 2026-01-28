# Approval Workflow Cabinet System

[![Node.js Version](https://img.shields.io/badge/node-18.x+-green)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/typescript-5.3+-blue)](https://www.typescriptlang.org/)
[![Express.js](https://img.shields.io/badge/express-4.18+-black)](https://expressjs.com/)
[![React](https://img.shields.io/badge/react-18.2+-blue)](https://reactjs.org/)

A comprehensive workflow management system for handling document approvals, file management, and permission-based workflows in enterprise B2B/B2C applications.

## Overview

The Approval Workflow Cabinet System is a full-stack TypeScript application designed to streamline approval processes, manage document lifecycles, and handle complex permission-based workflows. It provides role-based access control, real-time notifications, and comprehensive audit trails.

## Key Features

- **Approval Workflows**: Configurable multi-step approval processes
- **Permission Management**: Granular role-based access control
- **Document Management**: File versioning, history tracking, and metadata
- **Real-time Notifications**: Socket.io-based live updates
- **Audit Trail**: Complete activity logging and compliance tracking
- **Japanese Language Support**: Full UI localization with Japanese date formats
- **Responsive Design**: Mobile-friendly interface with Ant Design components

## Quick Start

### Prerequisites

- Node.js 18.x or later
- npm 9.x or later
- Docker (for PostgreSQL)
- Git

### Installation

1. **Clone and Setup**
```bash
git clone <repository-url>
cd speckitWkflowCabinet5
npm install
```

2. **Start Database**
```bash
docker-compose up -d
```

3. **Backend Setup**
```bash
cd backend
npm install
npm run dev
```

4. **Frontend Setup** (in another terminal)
```bash
cd frontend
npm install
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **API Documentation**: See [backend/docs/API.md](backend/docs/API.md)

## Project Structure

```
speckitWkflowCabinet5/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration (database, socket, etc.)
│   │   ├── controllers/     # Request handlers
│   │   ├── models/          # TypeORM entities
│   │   ├── services/        # Business logic
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Express middleware
│   │   ├── utils/           # Utilities (logger, pagination, search, etc.)
│   │   ├── migrations/      # Database migrations
│   │   └── server.ts        # Entry point
│   ├── scripts/             # Database backup/restore scripts
│   └── docs/                # Backend documentation
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API clients
│   │   ├── stores/          # Zustand state management
│   │   ├── utils/           # Utilities
│   │   ├── hooks/           # Custom React hooks
│   │   ├── types/           # TypeScript types
│   │   └── main.tsx         # Entry point
│   └── docs/                # Frontend documentation
├── specs/                   # Feature specifications
└── docs/                    # Deployment and general docs
```

## Documentation

- **[Quickstart Guide](specs/001-approval-workflow-cabinet/quickstart.md)** - Step-by-step setup instructions
- **[API Documentation](backend/docs/API.md)** - Backend API endpoints and authentication
- **[User Guide](frontend/docs/USER_GUIDE.md)** - User interface and workflow instructions
- **[Deployment Guide](docs/DEPLOYMENT.md)** - Production deployment checklist

## Development

### Running Tests

```bash
# Backend tests
cd backend
npm run test

# Frontend tests
cd frontend
npm run test
```

### Code Quality

```bash
# Linting
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

### Database Migrations

```bash
# Generate migration
npm run migration:generate

# Run migrations
npm run migration:run

# Revert migration
npm run migration:revert
```

### Database Backup/Restore

```bash
# Backup database
bash backend/scripts/backup-db.sh

# Restore database
bash backend/scripts/restore-db.sh
```

## Environment Variables

### Backend (.env)

```env
# Server
NODE_ENV=development
PORT=3001

# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=pass
DATABASE_NAME=postgres
DATABASE_SCHEMA=wkflowcab5
DB_POOL_SIZE=20

# Authentication
JWT_SECRET=your-secret-key-here
JWT_EXPIRY=24h

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# Logging
LOG_LEVEL=debug

# Email (Optional)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=user@example.com
SMTP_PASSWORD=password
```

### Frontend (.env)

```env
VITE_API_BASE_URL=http://localhost:3001
VITE_API_TIMEOUT=30000
REACT_APP_ERROR_TRACKING_URL=https://your-error-tracking-service.com
```

## Architecture

The system follows a layered architecture:

- **Controller Layer**: Request handling and validation
- **Service Layer**: Business logic and domain operations
- **Repository Layer**: Data access and persistence
- **Middleware Layer**: Cross-cutting concerns (logging, auth, performance)
- **Frontend Layer**: React components with Zustand state management

## Key Technologies

### Backend
- **Express.js** - Web framework
- **TypeORM** - Database ORM
- **PostgreSQL** - Database
- **Socket.io** - Real-time communication
- **Winston** - Logging
- **JWT** - Authentication
- **Multer** - File upload handling

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Zustand** - State management
- **Ant Design** - UI component library
- **React Router** - Routing
- **Axios** - HTTP client

## Security

- JWT-based authentication
- Role-based access control (RBAC)
- Helmet.js security headers
- CORS configuration
- SQL injection protection via TypeORM
- File upload validation and scanning

## Performance

- Database connection pooling (pool size: 20, idle timeout: 30s)
- Query performance monitoring (logs queries >3s)
- Request timing and memory tracking
- Pagination support (default 20, max 100 items)
- Lazy loading and code splitting

## Monitoring

- Winston-based logging with file rotation
- Request/response logging via Morgan
- Performance metrics collection
- Memory usage monitoring
- Database pool status tracking
- Error tracking and breadcrumb trails

## Support

For issues, feature requests, or questions:
1. Check the documentation in `/docs`
2. Review API documentation in `backend/docs/API.md`
3. Check the user guide in `frontend/docs/USER_GUIDE.md`

## License

ISC License

## Contributing

Please follow the established code style and patterns. Run linting and tests before submitting changes.

---

**Last Updated**: 2024-01-15
**Version**: 1.0.0
