# Node.js + Express Industry Prototype

A comprehensive, industry-standard Node.js + Express + TypeScript prototype project that follows enterprise-level best practices and can be used as a foundation for any backend application.

## 🚀 Features

- **TypeScript**: Full TypeScript support with strict configuration
- **Express.js**: Fast, unopinionated web framework
- **MongoDB**: NoSQL database with Mongoose ODM
- **Redis**: In-memory data structure store for caching
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: API rate limiting and security
- **Validation**: Request validation with Joi
- **Logging**: Structured logging with Winston
- **Testing**: Comprehensive testing with Jest
- **Docker**: Containerization support
- **CI/CD**: GitHub Actions workflow
- **Documentation**: API documentation with Swagger

## 📁 Project Structure

```
node-express-proto/
├── src/                        # Source code
│   ├── controllers/            # Route controllers
│   ├── middleware/             # Custom middleware
│   ├── routes/                 # API routes
│   ├── services/               # Business logic
│   ├── models/                 # Database models
│   ├── repositories/           # Data access layer
│   ├── utils/                 # Utility functions
│   ├── config/                 # Configuration
│   ├── types/                  # TypeScript definitions
│   ├── constants/              # Application constants
│   ├── validators/             # Input validation schemas
│   ├── jobs/                   # Background jobs
│   ├── websockets/             # WebSocket handlers
│   ├── app.ts                  # Express app configuration
│   └── server.ts               # Server entry point
├── tests/                      # Test files
├── docs/                       # Documentation
├── scripts/                    # Build and deployment scripts
├── docker/                     # Docker configuration
├── k8s/                        # Kubernetes manifests
└── monitoring/                 # Monitoring configuration
```

## 🛠️ Getting Started

### Prerequisites

- Node.js 16+
- MongoDB
- Redis
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd node-express-proto
```

2. Install dependencies:
```bash
npm install
```

3. Copy environment variables:
```bash
cp env.example .env
```

4. Update environment variables in `.env`:
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/node-express-proto
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-super-secret-jwt-key
```

5. Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`.

## 📜 Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run type-check` - Run TypeScript type checking

## 🏗️ Architecture

### MVC Pattern
```
Controller → Service → Repository → Model
     ↓         ↓          ↓         ↓
   Routes   Business   Data     Database
            Logic     Access
```

### Clean Architecture
```
Controllers (Interface) → Use Cases (Business Logic) → Entities (Domain) → Infrastructure (Data)
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for password security
- **Rate Limiting**: Prevent API abuse
- **CORS**: Cross-origin resource sharing
- **Helmet**: Security headers
- **Input Validation**: Request validation with Joi
- **SQL Injection Protection**: Parameterized queries

## 🧪 Testing

The project includes comprehensive testing:

- **Unit Tests**: Service and utility testing
- **Integration Tests**: API endpoint testing
- **E2E Tests**: End-to-end user flows
- **Coverage Reporting**: Code coverage analysis

Run tests:
```bash
npm test
npm run test:coverage
```

## 🚀 Deployment

### Docker Deployment
```bash
docker build -t node-express-proto .
docker run -p 3000:3000 node-express-proto
```

### Docker Compose
```bash
docker-compose up
```

### Environment Variables
Configure the following environment variables:

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://localhost:27017/node-express-proto
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-production-jwt-secret
```

## 📚 API Documentation

Once the server is running, visit:
- **Swagger UI**: `http://localhost:3000/docs`
- **Health Check**: `http://localhost:3000/health`

## 🔧 Configuration

### Database Configuration
- MongoDB connection with Mongoose
- Redis for caching and sessions
- Connection pooling and optimization

### Security Configuration
- JWT token configuration
- Password hashing settings
- Rate limiting configuration
- CORS settings

### Logging Configuration
- Winston logger setup
- Log levels and formatting
- File and console logging

## 📊 Monitoring

### Health Checks
- `/health` - Basic health check
- `/health/ready` - Readiness check
- `/health/live` - Liveness check

### Logging
- Structured logging with Winston
- Request/response logging
- Error tracking and monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Express.js team for the amazing framework
- TypeScript team for excellent type safety
- MongoDB team for the database
- All open source contributors

---

**Built with ❤️ using industry best practices**

