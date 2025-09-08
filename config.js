// Configuration file for MemeMint app
// Copy this to .env and fill in your actual values

export const config = {
  // Get your Privy App ID from https://console.privy.io/
  PRIVY_APP_ID: process.env.EXPO_PUBLIC_PRIVY_APP_ID || 'your-privy-app-id-here',
  
  // Optional: API URLs for your backend
  API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api',
};

// Instructions:
// 1. Create a .env file in the root directory
// 2. Add: EXPO_PUBLIC_PRIVY_APP_ID=your-actual-privy-app-id
// 3. Get your Privy App ID from https://console.privy.io/
