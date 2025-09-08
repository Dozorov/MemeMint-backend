import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { usePrivy } from '@privy-io/expo';
import { useRouter } from 'expo-router';

export default function HomePage() {
  const privy = usePrivy();
  const router = useRouter();
  
  // Add error handling for when Privy is not available
  if (!privy) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.welcomeText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { user, logout } = privy;

  // Debug: Log available functions and user object
  React.useEffect(() => {
    console.log('HomePage - Available functions:', {
      logout: typeof logout,
      user: !!user,
    });
    if (user) {
      console.log('HomePage - User object:', user);
      console.log('HomePage - User properties:', Object.keys(user));
    }
  }, [logout, user]);

  const handleLogout = async () => {
    // Show confirmation dialog first
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Attempting to logout...');
              
              if (!logout) {
                Alert.alert('Error', 'Logout function not available');
                return;
              }

              await logout();
              console.log('Logout successful');
              
              // Show success message and redirect
              Alert.alert('Success', 'Logged out successfully!', [
                {
                  text: 'OK',
                  onPress: () => {
                    router.replace('/sign-in');
                  }
                }
              ]);
              
            } catch (error) {
              console.error('Logout failed:', error);
              Alert.alert('Error', `Logout failed: ${error instanceof Error ? error.message : String(error)}`);
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>MemeMint</Text>
          <View style={styles.userInfo}>
            <Text style={styles.userText}>
              {(user as any)?.email?.address || user?.id || 'User'}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.welcomeText}>
            Welcome back, {(user as any)?.email?.address || user?.id || 'User'}!
          </Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Your Wallet</Text>
            <Text style={styles.cardSubtitle}>
              {(user as any)?.wallet?.address 
                ? `${(user as any).wallet.address.slice(0, 6)}...${(user as any).wallet.address.slice(-4)}`
                : 'No wallet connected'
              }
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Account Info</Text>
            <Text style={styles.cardSubtitle}>
              Email: {(user as any)?.email?.address || 'Not provided'}
            </Text>
            <Text style={styles.cardSubtitle}>
              Phone: {(user as any)?.phone?.number || 'Not provided'}
            </Text>
            <Text style={styles.cardSubtitle}>
              User ID: {user?.id || 'Not available'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1f1f3a',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  userInfo: {
    backgroundColor: '#1f1f3a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  userText: {
    color: '#a0a0a0',
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    padding: 20,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#1f1f3a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 4,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
