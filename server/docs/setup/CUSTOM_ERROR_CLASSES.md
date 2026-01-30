# Custom Error Classes Documentation

## Overview

The project now uses custom error classes for better error handling, type safety, and consistent error responses across the application.

## Available Error Classes

All error classes are located in `src/utils/errors.ts` and extend the base `AppError` class.

### Base Class

#### `AppError`
- **Purpose:** Base class for all application errors
- **Properties:**
  - `statusCode`: HTTP status code
  - `message`: Error message
  - `isOperational`: Whether error is operational (expected) or not
  - `errors`: Array of error messages (for validation errors)
  - `details`: Additional error details

### Specific Error Classes

#### `ValidationError` (400)
- Used when request data fails validation
- Example: Missing required fields, invalid format

#### `UnauthorizedError` (401)
- Used when authentication is required but missing/invalid
- Example: Invalid token, expired token

#### `ForbiddenError` (403)
- Used when user is authenticated but lacks permission
- Example: User trying to access admin-only resource

#### `NotFoundError` (404)
- Used when requested resource doesn't exist
- Example: User not found, resource not found

#### `ConflictError` (409)
- Used when request conflicts with current state
- Example: Duplicate email, username already exists

#### `RateLimitError` (429)
- Used when rate limit is exceeded
- Example: Too many login attempts

#### `BadRequestError` (400)
- Used for malformed requests
- Example: Invalid request format

#### `UnprocessableEntityError` (422)
- Used when request is syntactically correct but semantically invalid
- Example: Validation failed, business logic violation

#### `InternalServerError` (500)
- Used for unexpected server errors
- `isOperational: false` - logged at error level

#### `DatabaseError` (500)
- Used when database operations fail
- `isOperational: false` - logged at error level

#### `ExternalServiceError` (502/503)
- Used when external API/service fails
- Example: Email service down, payment gateway error

## Usage Examples

### Basic Usage

```typescript
import { NotFoundError, ConflictError, ValidationError } from '@/utils/errors';

// User not found
if (!user) {
  throw new NotFoundError('User not found', { userId });
}

// Duplicate email
if (emailExists) {
  throw new ConflictError('Email already exists', { email });
}

// Validation error with multiple fields
if (!isValid) {
  throw new ValidationError('Validation failed', [
    'Email is required',
    'Password must be at least 8 characters'
  ]);
}
```

### In Services

```typescript
import { NotFoundError, UnauthorizedError, ConflictError } from '@/utils/errors';

class UserService {
  async getUserById(id: string) {
    const user = await userRepository.findById(id);
    
    if (!user) {
      throw new NotFoundError('User not found', { userId: id });
    }
    
    return user;
  }

  async createUser(data: CreateUserData) {
    const exists = await userRepository.emailExists(data.email);
    
    if (exists) {
      throw new ConflictError('Email already exists', { email: data.email });
    }
    
    return await userRepository.create(data);
  }

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }
    
    const isValid = await comparePassword(password, user.password);
    if (!isValid) {
      throw new UnauthorizedError('Invalid credentials');
    }
    
    return user;
  }
}
```

### With Details

```typescript
import { ValidationError, NotFoundError } from '@/utils/errors';

// Validation with details
throw new ValidationError('Invalid input', ['Field is required'], {
  field: 'email',
  received: email,
  expected: 'valid email format'
});

// Not found with details
throw new NotFoundError('Resource not found', {
  resource: 'User',
  id: userId,
  timestamp: new Date()
});
```

## Error Handler Integration

The global error handler (`src/middleware/errorHandler.ts`) automatically handles all custom error classes:

1. **Operational Errors** (expected errors):
   - Logged at `warn` level
   - Status code and message extracted automatically
   - Sent to client

2. **Non-Operational Errors** (unexpected errors):
   - Logged at `error` level with full stack trace
   - Status code and message extracted automatically
   - Sent to client (without sensitive details)

3. **Third-Party Errors**:
   - JWT errors, Mongoose errors, PostgreSQL errors
   - Automatically converted to appropriate status codes

## Benefits

1. **Type Safety:** TypeScript knows the exact error type
2. **Consistency:** All errors follow the same structure
3. **Better Logging:** Operational vs non-operational errors logged differently
4. **Cleaner Code:** No need for generic error objects
5. **Stack Traces:** Properly maintained for debugging
6. **PostgreSQL Support:** Handles PostgreSQL error codes automatically

## Migration Guide

### Before (Generic Error Objects)

```typescript
// ❌ Old way
if (!user) {
  throw {
    statusCode: HttpStatus.NOT_FOUND,
    message: 'User not found'
  };
}
```

### After (Custom Error Classes)

```typescript
// ✅ New way
import { NotFoundError } from '@/utils/errors';

if (!user) {
  throw new NotFoundError('User not found', { userId });
}
```

## Best Practices

1. **Use Specific Error Classes:** Choose the most specific error class
2. **Provide Details:** Include relevant context in `details` parameter
3. **Keep Messages Clear:** Error messages should be user-friendly
4. **Operational vs Non-Operational:**
   - Operational: Expected errors (user mistakes, validation failures)
   - Non-Operational: Unexpected errors (bugs, system failures)

## Testing

```typescript
import { NotFoundError, ConflictError } from '@/utils/errors';

// Test error throwing
expect(() => {
  throw new NotFoundError('User not found');
}).toThrow(NotFoundError);

// Test error properties
try {
  throw new ConflictError('Email exists', { email: 'test@example.com' });
} catch (error) {
  expect(error).toBeInstanceOf(ConflictError);
  expect(error.statusCode).toBe(409);
  expect(error.details.email).toBe('test@example.com');
}
```


