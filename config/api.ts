// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
};

// Environment check
export const isDevelopment = __DEV__;
export const isProduction = !__DEV__;

// Log API configuration in development
if (isDevelopment) {
  console.log('API Configuration:', {
    BASE_URL: API_CONFIG.BASE_URL,
    ENVIRONMENT: isDevelopment ? 'development' : 'production',
  });
}
