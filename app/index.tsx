import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { usePrivy } from '@privy-io/expo';

function LoadingScreen() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#6366f1" />
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );
}

export default function IndexPage() {
  const privy = usePrivy();
  const router = useRouter();

  // Add error handling for when Privy is not available
  if (!privy) {
    return <LoadingScreen />;
  }

  const { isReady, user } = privy;

  useEffect(() => {
    console.log('IndexPage - Auth state changed:', { isReady, user: !!user });
    if (isReady) {
      if (user) {
        // User is authenticated, redirect to main app
        console.log('IndexPage - Redirecting to home page');
        router.replace('/home');
      } else {
        // User is not authenticated, redirect to sign-in
        console.log('IndexPage - Redirecting to sign-in page');
        router.replace('/sign-in');
      }
    }
  }, [isReady, user, router]);

  // Show loading screen while Privy is initializing
  if (!isReady) {
    return <LoadingScreen />;
  }

  // This should not render as we redirect above, but just in case
  return <LoadingScreen />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
    fontWeight: '500',
  },
});
