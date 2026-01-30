# Contributing Guide

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- MongoDB 5.0+
- Redis 6.0+
- Git

### Setup Development Environment

1. **Fork and Clone Repository**
   ```bash
   git clone https://github.com/your-username/node-express-proto.git
   cd node-express-proto
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Environment**
   ```bash
   cp env.example .env
   ```

4. **Start Development Services**
   ```bash
   # Start MongoDB
   mongod

   # Start Redis
   redis-server

   # Start development server
   npm run dev
   ```

## Development Workflow

### 1. Create Feature Branch
```bash
git checkout -b feature/your-feature-name
```

### 2. Make Changes
- Write clean, readable code
- Follow existing code style
- Add tests for new features
- Update documentation if needed

### 3. Test Your Changes
```bash
# Run linting
npm run lint

# Run type checking
npm run type-check

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

### 4. Commit Changes
```bash
git add .
git commit -m "feat: add new feature"
```

### 5. Push and Create Pull Request
```bash
git push origin feature/your-feature-name
```

## Code Standards

### TypeScript Guidelines

#### Type Definitions
```typescript
// Use interfaces for object shapes
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

// Use enums for constants
enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  MODERATOR = 'moderator'
}

// Use type aliases for unions
type Status = 'pending' | 'approved' | 'rejected';
```

#### Function Definitions
```typescript
// Use explicit return types
function getUserById(id: string): Promise<User | null> {
  // Implementation
}

// Use arrow functions for callbacks
const users = data.map((user: User) => ({
  id: user.id,
  name: `${user.firstName} ${user.lastName}`
}));
```

#### Error Handling
```typescript
// Use custom error classes
class ValidationError extends Error {
  constructor(message: string, public field: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

// Use try-catch blocks
try {
  const result = await someAsyncOperation();
  return result;
} catch (error) {
  logger.error('Operation failed:', error);
  throw new ValidationError('Invalid input', 'field');
}
```

### ESLint Rules

#### Code Style
```typescript
// Use const for immutable values
const API_URL = 'https://api.example.com';

// Use let for mutable values
let currentUser: User | null = null;

// Use arrow functions for short functions
const isActive = (user: User): boolean => user.isActive;

// Use template literals
const message = `Welcome ${user.firstName}!`;
```

#### Import/Export
```typescript
// Use named exports
export const userService = new UserService();

// Use default exports for main classes
export default class UserController {
  // Implementation
}

// Group imports
import { Request, Response } from 'express';
import { User } from '@/models';
import { userService } from '@/services';
```

### File Organization

#### Directory Structure
```
src/
├── controllers/          # Route controllers
├── services/            # Business logic
├── models/              # Database models
├── middleware/          # Express middleware
├── routes/              # API routes
├── utils/               # Utility functions
├── types/               # TypeScript types
├── constants/           # Application constants
├── validators/          # Input validation
├── jobs/                # Background jobs
├── websockets/          # WebSocket handlers
└── config/              # Configuration
```

#### File Naming
- Use camelCase for files: `userController.ts`
- Use PascalCase for classes: `UserController`
- Use camelCase for functions: `getUserById`
- Use UPPER_CASE for constants: `API_ENDPOINTS`

## Testing Guidelines

### Unit Tests

#### Test Structure
```typescript
describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    userService = new UserService();
  });

  describe('createUser', () => {
    it('should create a user with valid data', async () => {
      // Arrange
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Password123!'
      };

      // Act
      const result = await userService.createUser(userData);

      // Assert
      expect(result).toBeDefined();
      expect(result.email).toBe(userData.email);
    });

    it('should throw error for invalid email', async () => {
      // Arrange
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'invalid-email',
        password: 'Password123!'
      };

      // Act & Assert
      await expect(userService.createUser(userData))
        .rejects.toThrow('Invalid email format');
    });
  });
});
```

#### Test Naming
- Use descriptive test names
- Follow pattern: `should [expected behavior] when [condition]`
- Group related tests with `describe` blocks

### Integration Tests

#### API Testing
```typescript
describe('Auth API', () => {
  beforeEach(async () => {
    await setupTestDatabase();
  });

  afterEach(async () => {
    await cleanupTestDatabase();
  });

  it('should register a new user', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!'
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('token');
  });
});
```

### Test Coverage

#### Coverage Requirements
- Unit tests: > 80% coverage
- Integration tests: > 70% coverage
- Critical paths: 100% coverage

#### Coverage Commands
```bash
# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- --grep "UserService"

# Run tests in watch mode
npm run test:watch
```

## Documentation Standards

### Code Documentation

#### JSDoc Comments
```typescript
/**
 * Creates a new user in the database
 * @param userData - User data object
 * @param userData.firstName - User's first name
 * @param userData.lastName - User's last name
 * @param userData.email - User's email address
 * @param userData.password - User's password
 * @returns Promise<User> - Created user object
 * @throws {ValidationError} When input data is invalid
 * @throws {ConflictError} When email already exists
 */
async createUser(userData: CreateUserData): Promise<User> {
  // Implementation
}
```

#### README Files
```markdown
# Module Name

Brief description of the module.

## Usage

```typescript
import { userService } from '@/services';

const user = await userService.createUser({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  password: 'Password123!'
});
```

## API

### Methods

#### createUser(userData)
Creates a new user.

**Parameters:**
- `userData` (CreateUserData): User data object

**Returns:**
- `Promise<User>`: Created user object

**Throws:**
- `ValidationError`: When input data is invalid
- `ConflictError`: When email already exists
```

### API Documentation

#### OpenAPI/Swagger
```typescript
/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 */
```

## Pull Request Process

### 1. Before Submitting
- [ ] Run tests and ensure they pass
- [ ] Run linting and fix any issues
- [ ] Update documentation if needed
- [ ] Add tests for new features
- [ ] Update README if needed

### 2. Pull Request Template
```markdown
## Description
Brief description of changes.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No breaking changes (or documented)
```

### 3. Review Process
- Code review by at least one team member
- All tests must pass
- No linting errors
- Documentation updated
- No breaking changes without discussion

## Commit Guidelines

### Commit Message Format
```
type(scope): description

[optional body]

[optional footer]
```

#### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Test changes
- `chore`: Build process or auxiliary tool changes

#### Examples
```
feat(auth): add JWT token refresh functionality

fix(user): resolve email validation issue

docs(api): update authentication endpoints

test(user): add unit tests for user service
```

### Commit Best Practices
- Use present tense: "add feature" not "added feature"
- Use imperative mood: "move cursor to..." not "moves cursor to..."
- Limit first line to 72 characters
- Reference issues and pull requests when applicable

## Issue Guidelines

### Bug Reports
```markdown
**Bug Description**
Clear description of the bug.

**Steps to Reproduce**
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected Behavior**
What you expected to happen.

**Actual Behavior**
What actually happened.

**Environment**
- OS: [e.g. Windows 10]
- Node.js version: [e.g. 18.17.0]
- Browser: [e.g. Chrome 91]

**Additional Context**
Any other context about the problem.
```

### Feature Requests
```markdown
**Feature Description**
Clear description of the feature.

**Use Case**
Why is this feature needed?

**Proposed Solution**
How should this feature work?

**Alternatives**
Other solutions you've considered.

**Additional Context**
Any other context about the feature request.
```

## Security Guidelines

### Security Best Practices
- Never commit secrets or API keys
- Use environment variables for sensitive data
- Validate all input data
- Use parameterized queries
- Implement proper authentication
- Follow OWASP guidelines

### Reporting Security Issues
- Report security issues privately to maintainers
- Do not create public issues for security vulnerabilities
- Provide detailed information about the vulnerability
- Allow reasonable time for fixes before disclosure

## Performance Guidelines

### Performance Best Practices
- Use database indexes appropriately
- Implement caching where beneficial
- Optimize database queries
- Use connection pooling
- Monitor memory usage
- Profile code for bottlenecks

### Performance Testing
```typescript
// Load testing example
describe('Performance Tests', () => {
  it('should handle 100 concurrent requests', async () => {
    const requests = Array(100).fill(null).map(() =>
      request(app).get('/api/v1/users')
    );

    const responses = await Promise.all(requests);
    const successCount = responses.filter(r => r.status === 200).length;
    
    expect(successCount).toBe(100);
  });
});
```

## Release Process

### Version Numbering
- Follow semantic versioning (MAJOR.MINOR.PATCH)
- MAJOR: Breaking changes
- MINOR: New features (backward compatible)
- PATCH: Bug fixes (backward compatible)

### Release Checklist
- [ ] All tests pass
- [ ] Documentation updated
- [ ] Version bumped
- [ ] Changelog updated
- [ ] Release notes prepared
- [ ] Security review completed

### Release Commands
```bash
# Update version
npm version patch

# Create release
git tag v1.0.1
git push origin v1.0.1

# Publish to npm (if applicable)
npm publish
```

## Getting Help

### Resources
- [Node.js Documentation](https://nodejs.org/docs/)
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

### Community
- GitHub Discussions
- Discord/Slack channels
- Stack Overflow
- Developer forums

### Contact
- Maintainers: [list maintainers]
- Email: [contact email]
- Issues: [GitHub issues link]

