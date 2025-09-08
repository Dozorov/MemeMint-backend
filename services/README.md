# API Services

This directory contains the API service layer for the MemeMint React Native app.

## Structure

- `api.ts` - Core API service with HTTP client functionality
- `userService.ts` - User-specific API operations
- `../types/api.ts` - TypeScript interfaces for API data
- `../config/api.ts` - API configuration and environment settings

## Usage

### Basic API Service

```typescript
import apiService from './services/api';

// Make a request
const data = await apiService.createPrivyUser(userData);
```

### User Service

```typescript
import userService from './services/userService';

// Create a new Privy user
const user = await userService.createPrivyUser({
  privyUserId: 'privy-123',
  email: 'user@example.com',
  username: 'username',
});

// Get user by Privy ID
const user = await userService.getUserByPrivyId('privy-123');
```

## Configuration

Set the following environment variables in your `.env` file:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
```

## Features

- **Environment Configuration**: API URL from environment variables
- **Type Safety**: Full TypeScript support with interfaces
- **Error Handling**: Comprehensive error handling and logging
- **Retry Logic**: Automatic retry for network failures
- **Timeout**: Request timeout protection
- **Logging**: Detailed request/response logging in development

## Error Handling

The API service includes:
- Network error retry (up to 3 attempts)
- Timeout protection (10 seconds)
- Detailed error logging
- Graceful fallback for backend unavailability

## Development

In development mode, the service logs all API requests and responses for debugging.
