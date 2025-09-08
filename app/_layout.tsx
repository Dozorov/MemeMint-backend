import React from 'react';
import { Slot } from 'expo-router';
import { PrivyProvider } from '@privy-io/expo';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';

// You'll need to set this in your environment variables
const PRIVY_APP_ID = process.env.EXPO_PUBLIC_PRIVY_APP_ID || '';
const PRIVY_CLIENT_ID = process.env.EXPO_PUBLIC_PRIVY_CLIENT_ID || '';

// Debug: Log the current Privy configuration
console.log('Privy App ID:', PRIVY_APP_ID);
console.log('Environment variables:', {
  EXPO_PUBLIC_PRIVY_APP_ID: process.env.EXPO_PUBLIC_PRIVY_APP_ID,
});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  // Don't render until fonts are loaded to prevent issues
  if (!fontsLoaded) {
    return null;
  }

  return (
    <PrivyProvider 
      appId={PRIVY_APP_ID}
      clientId={PRIVY_CLIENT_ID}
      config={{
        embedded: {
          ethereum: {
            createOnLogin: 'users-without-wallets',
          },
        },
      }}
    >
      <Slot />
    </PrivyProvider>
  );
}
