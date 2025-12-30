# School Management System API

A comprehensive school management system built with NestJS, Prisma, and PostgreSQL featuring robust authentication, role-based access control, and RESTful APIs.

## 🚀 Features

### Authentication & Security
- ✅ JWT-based authentication with access and refresh tokens
- ✅ Secure password hashing with bcrypt (12 rounds)
- ✅ Role-based access control (RBAC) - Admin, Teacher, Student
- ✅ Password reset functionality
- ✅ Token refresh and revocation
- ✅ Rate limiting to prevent brute force attacks
- ✅ CORS configuration
- ✅ Helmet for security headers
- ✅ Input validation and sanitization

### Student Management
- ✅ Create, read, update, and delete students
- ✅ Auto-generated student emails and temporary passwords
- ✅ Pagination support
- ✅ Class enrollment

### Class Management
- ✅ Create, read, update, and delete classes
- ✅ View students in each class
- ✅ Enroll students in classes
- ✅ Pagination support

### API Documentation
- ✅ Comprehensive Swagger/OpenAPI documentation
- ✅ Interactive API testing interface
- ✅ Detailed examples and schemas

### Monitoring & Health
- ✅ Health check endpoints
- ✅ Database connectivity monitoring
- ✅ Memory and disk usage monitoring
- ✅ Structured logging

### Testing
- ✅ Unit tests for services
- ✅ Jest testing framework
- ✅ Test coverage reporting

## 📋 Prerequisites

- Node.js >= 18.x
- PostgreSQL >= 14.x
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd school-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=3000
   DATABASE_URL="postgresql://username:password@localhost:5432/school_management"
   JWT_SECRET=your-super-secret-jwt-key
   JWT_REFRESH_SECRET=your-super-secret-refresh-key
   ALLOWED_ORIGINS=http://localhost:3000
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Run migrations
   npx prisma migrate dev --name init
   
   # (Optional) Seed the database
   npx prisma db seed
   ```

5. **Start the application**
   ```bash
   # Development
   npm run start:dev
   
   # Production
   npm run build
   npm run start:prod
   ```

## 📚 API Documentation

Once the application is running, access the interactive API documentation:

- **Swagger UI**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health

### Authentication Flow

1. **Sign Up** - Create a new user account
   ```http
   POST /auth/signup
   Content-Type: application/json

   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "SecurePass@123",
     "role": "STUDENT"
   }
   ```

2. **Login** - Authenticate and receive tokens
   ```http
   POST /auth/login
   Content-Type: application/json

   {
     "email": "john@example.com",
     "password": "SecurePass@123"
   }
   ```

3. **Use Access Token** - Include in Authorization header
   ```http
   GET /students
   Authorization: Bearer <access_token>
   ```

4. **Refresh Token** - Get new tokens when expired
   ```http
   POST /auth/refresh
   Content-Type: application/json

   {
     "refreshToken": "<refresh_token>"
   }
   ```

5. **Logout** - Invalidate all refresh tokens
   ```http
   POST /auth/logout
   Authorization: Bearer <access_token>
   ```

## 🔐 User Roles & Permissions

### Admin
- Full access to all endpoints
- Can create, update, and delete students and classes
- Can view all data

### Teacher
- Can view students and classes
- Can enroll students in classes
- Cannot create or delete resources

### Student
- Can view their own profile
- Limited access to endpoints

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e
```

## 📊 Database Schema

### User
- id (UUID)
- name (String)
- email (String, unique)
- passwordHash (String)
- role (Enum: ADMIN, TEACHER, STUDENT)
- timestamps

### Student
- id (UUID)
- name (String)
- age (Integer)
- classId (UUID, optional)
- userId (UUID, unique)
- timestamps

### Class
- id (UUID)
- name (String)
- section (String)
- timestamps
- Unique constraint on [name, section]

### RefreshToken
- id (UUID)
- userId (UUID)
- token (String, unique)
- expiresAt (DateTime)
- createdAt (DateTime)

### PasswordResetToken
- id (UUID)
- userId (UUID)
- token (String, unique)
- expiresAt (DateTime)
- createdAt (DateTime)

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| NODE_ENV | Environment mode | development | No |
| PORT | Server port | 3000 | No |
| DATABASE_URL | PostgreSQL connection string | - | Yes |
| JWT_SECRET | Secret for access tokens | - | Yes |
| JWT_REFRESH_SECRET | Secret for refresh tokens | - | Yes |
| JWT_EXPIRATION | Access token expiration | 15m | No |
| JWT_REFRESH_EXPIRATION | Refresh token expiration | 7d | No |
| ALLOWED_ORIGINS | Comma-separated CORS origins | http://localhost:3000 | No |
| THROTTLE_TTL | Rate limit window (seconds) | 60 | No |
| THROTTLE_LIMIT | Max requests per window | 10 | No |

## 🚦 Rate Limiting

The API implements rate limiting to prevent abuse:
- Default: 10 requests per 60 seconds per IP
- Configurable via environment variables
- Returns 429 (Too Many Requests) when limit exceeded

## 🏥 Health Checks

### Endpoints

1. **Comprehensive Health Check**
   ```http
   GET /health
   ```
   Checks: Database, Memory, Disk

2. **Readiness Check**
   ```http
   GET /health/ready
   ```
   Indicates if app is ready to serve traffic

3. **Liveness Check**
   ```http
   GET /health/live
   ```
   Indicates if app is alive

## 📝 Logging

The application uses structured JSON logging:
- Request/response logging
- Error tracking with stack traces
- Contextual information (service, timestamp, level)

## 🔒 Security Best Practices

✅ **Implemented:**
- Password complexity requirements (8+ chars, uppercase, lowercase, number, special char)
- JWT token expiration and refresh
- Rate limiting
- CORS configuration
- Helmet security headers
- Input validation and sanitization
- SQL injection prevention (Prisma ORM)
- XSS protection

⚠️ **Additional Recommendations:**
- Use HTTPS in production
- Implement refresh token rotation
- Add two-factor authentication
- Set up monitoring and alerting
- Regular security audits
- Keep dependencies updated

## 🐳 Docker Support

```dockerfile
# Dockerfile example
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

## 📈 Performance Optimization

- ✅ Database query optimization with Prisma
- ✅ Response compression
- ✅ Pagination for large datasets
- ✅ Database indexes on frequently queried fields
- ✅ Connection pooling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

For support, email support@school-management.com or open an issue on GitHub.

## 🎯 Roadmap

- [ ] Email service integration
- [ ] File upload for student photos
- [ ] Attendance tracking
- [ ] Grades and marks management
- [ ] Parent/guardian accounts
- [ ] SMS notifications
- [ ] Report generation
- [ ] Calendar integration
- [ ] Mobile app
- [ ] Multi-tenancy support

## 📞 Contact

- Project Maintainer: Your Name
- Email: your.email@example.com
- GitHub: @yourusername

---

**Built with ❤️ using NestJS**
