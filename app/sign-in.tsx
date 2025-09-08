import React from 'react';
import { useLoginWithEmail, usePrivy } from '@privy-io/expo';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  StatusBar,
} from 'react-native';
import userService from '../services/userService';
import { CreatePrivyUserDto } from '../types/api';

export default function SignInPage() {
  const [email, setEmail] = React.useState('');
  const [code, setCode] = React.useState('');
  const [codeSent, setCodeSent] = React.useState(false);
  const [showEmailForm, setShowEmailForm] = React.useState(false);
  const [showVerificationForm, setShowVerificationForm] = React.useState(false);
  const [showProfileSetup, setShowProfileSetup] = React.useState(false);
  const [username, setUsername] = React.useState('');
  const [profilePicture, setProfilePicture] = React.useState(null);

  const { sendCode, loginWithCode } = useLoginWithEmail();
  const privy = usePrivy();
  const router = useRouter();

  // Debug: Log the available functions
  React.useEffect(() => {
    console.log('SignInPage - Available functions:', {
      sendCode: typeof sendCode,
      loginWithCode: typeof loginWithCode,
    });
  }, [sendCode, loginWithCode]);

  const handleContinueWithEmail = () => {
    setShowEmailForm(true);
  };

  const handleBackToMain = () => {
    setShowEmailForm(false);
    setShowVerificationForm(false);
    setShowProfileSetup(false);
    setCodeSent(false);
    setEmail('');
    setCode('');
    setUsername('');
    setProfilePicture(null);
  };

  const handleBackToEmail = () => {
    setShowVerificationForm(false);
    setShowEmailForm(true);
  };

  const handleBackToVerification = () => {
    setShowProfileSetup(false);
    setShowVerificationForm(true);
  };

  const sendUserDataToBackend = async (privyUser: any) => {
    try {
      const userData: CreatePrivyUserDto = {
        privyUserId: privyUser.id,
        email: privyUser.email?.address || email,
        username: username,
        profilePicture: profilePicture || undefined,
        walletAddress: privyUser.wallet?.address,
      };

      console.log('Sending user data to backend:', userData);

      const result = await userService.createPrivyUser(userData);
      console.log('User data saved to backend:', result);
      return result;
    } catch (error) {
      console.error('Failed to send user data to backend:', error);
      // Don't throw error - allow user to continue even if backend fails
      return null;
    }
  };

  // Step 1: Email Input Form
  if (showEmailForm) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackToMain} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emailFormContainer}>
          <Text style={styles.emailFormTitle}>Enter your email</Text>
          <Text style={styles.emailFormSubtitle}>
            We'll send you a verification code
          </Text>

          <TextInput
            style={styles.emailInput}
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            placeholderTextColor="#666"
            inputMode="email"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
          />

          <TouchableOpacity
            style={[styles.continueButton, (!email || !email.includes('@')) && styles.continueButtonDisabled]}
            onPress={async () => {
              if (!email || !email.includes('@')) {
                Alert.alert('Error', 'Please enter a valid email address');
                return;
              }
              
              try {
                console.log('Attempting to send code to:', email);
                
                if (!sendCode) {
                  Alert.alert('Error', 'Authentication service not available');
                  return;
                }
                
                await sendCode({ email });
                console.log('Code sent successfully');
                setShowEmailForm(false);
                setShowVerificationForm(true);
              } catch (error) {
                console.error('Failed to send verification code:', error);
                Alert.alert('Error', `Failed to send verification code: ${error instanceof Error ? error.message : String(error)}`);
              }
            }}
            disabled={!email || !email.includes('@')}
          >
            <Text style={styles.continueButtonText}>Send Code</Text>
          </TouchableOpacity>

          {/* Test account quick access */}
          <TouchableOpacity
            style={styles.testButton}
            onPress={() => {
              setEmail('test-4709@privy.io');
              setCode('591978');
              setShowEmailForm(false);
              setShowVerificationForm(true);
            }}
          >
            <Text style={styles.testButtonText}>Use Test Account</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Step 2: Verification Code Form
  if (showVerificationForm) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackToEmail} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emailFormContainer}>
          <Text style={styles.emailFormTitle}>Enter verification code</Text>
          <Text style={styles.emailFormSubtitle}>
            We sent a code to {email}
          </Text>

          <TextInput
            style={styles.emailInput}
            value={code}
            onChangeText={setCode}
            placeholder="Verification code"
            placeholderTextColor="#666"
            inputMode="numeric"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="number-pad"
          />

          <TouchableOpacity
            style={[styles.continueButton, (!code || code.length < 4) && styles.continueButtonDisabled]}
            onPress={async () => {
              if (!code || code.length < 4) {
                Alert.alert('Error', 'Please enter the verification code');
                return;
              }
              
              try {
                console.log('Attempting to login with code:', code, 'for email:', email);
                await loginWithCode({ code, email });
                console.log('Login successful - moving to profile setup');
                
                setShowVerificationForm(false);
                setShowProfileSetup(true);
                
              } catch (error) {
                console.error('Login failed:', error);
                Alert.alert('Error', `Login failed: ${error instanceof Error ? error.message : String(error)}`);
              }
            }}
            disabled={!code || code.length < 4}
          >
            <Text style={styles.continueButtonText}>Verify & Continue</Text>
          </TouchableOpacity>

          {/* Resend code option */}
          <TouchableOpacity
            style={styles.resendButton}
            onPress={async () => {
              try {
                await sendCode({ email });
                Alert.alert('Success', 'Verification code sent again');
              } catch (error) {
                Alert.alert('Error', 'Failed to resend code');
              }
            }}
          >
            <Text style={styles.resendButtonText}>Resend Code</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Step 3: Profile Setup Form
  if (showProfileSetup) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackToVerification} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emailFormContainer}>
          <Text style={styles.emailFormTitle}>Complete your profile</Text>
          <Text style={styles.emailFormSubtitle}>
            Add a username and profile picture
          </Text>

          {/* Profile Picture Section */}
          <View style={styles.profilePictureSection}>
            <TouchableOpacity style={styles.profilePictureButton}>
              <Text style={styles.profilePictureIcon}>📷</Text>
              <Text style={styles.profilePictureText}>Add Photo</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.emailInput}
            value={username}
            onChangeText={setUsername}
            placeholder="Username"
            placeholderTextColor="#666"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity
            style={[styles.continueButton, (!username || username.length < 3) && styles.continueButtonDisabled]}
            onPress={async () => {
              if (!username || username.length < 3) {
                Alert.alert('Error', 'Please enter a username (at least 3 characters)');
                return;
              }
              
              try {
                // Get the current Privy user
                if (!privy || !privy.user) {
                  Alert.alert('Error', 'User not authenticated. Please try logging in again.');
                  return;
                }

                const privyUser = privy.user;
                console.log('Privy user data:', privyUser);
                
                // Send user data to backend
                await sendUserDataToBackend(privyUser);
                
                Alert.alert('Success', 'Profile setup complete! Redirecting to home page...', [
                  {
                    text: 'OK',
                    onPress: () => {
                      router.replace('/home');
                    }
                  }
                ]);
                
              } catch (error) {
                console.error('Profile setup failed:', error);
                Alert.alert('Error', `Profile setup failed: ${error instanceof Error ? error.message : String(error)}`);
              }
            }}
            disabled={!username || username.length < 3}
          >
            <Text style={styles.continueButtonText}>Complete Setup</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.mainContainer}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>💰</Text>
          </View>
        </View>

        {/* Continue with Email Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.continueWithEmailButton}
            onPress={handleContinueWithEmail}
          >
            <View style={styles.buttonIcon}>
              <Text style={styles.emailIcon}>✉️</Text>
            </View>
            <Text style={styles.buttonText}>Continue with Email</Text>
          </TouchableOpacity>
        </View>

        {/* Legal disclaimer */}
        <Text style={styles.legalText}>
          By continuing you agree to our Terms of Use and Privacy Policy.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  mainContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#10b981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  logoText: {
    fontSize: 60,
  },
  buttonContainer: {
    paddingHorizontal: 20,
  },
  continueWithEmailButton: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#333',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonIcon: {
    marginRight: 12,
  },
  emailIcon: {
    fontSize: 20,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  legalText: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 20,
  },
  // Email form styles
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 10,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  emailFormContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  emailFormTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
  },
  emailFormSubtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  emailInput: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 16,
  },
  continueButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#10b981',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  continueButtonDisabled: {
    backgroundColor: '#333333',
    shadowOpacity: 0,
    elevation: 0,
  },
  continueButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  testButton: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  testButtonText: {
    color: '#10b981',
    fontSize: 14,
    fontWeight: '500',
  },
  resendButton: {
    backgroundColor: 'transparent',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginTop: 16,
  },
  resendButtonText: {
    color: '#10b981',
    fontSize: 14,
    fontWeight: '500',
  },
  profilePictureSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  profilePictureButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profilePictureIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  profilePictureText: {
    color: '#666666',
    fontSize: 12,
    fontWeight: '500',
  },
});