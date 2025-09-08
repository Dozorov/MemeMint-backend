import apiService from './api';
import { CreatePrivyUserDto, User } from '../types/api';

class UserService {
  async createPrivyUser(userData: CreatePrivyUserDto): Promise<User> {
    try {
      console.log('Creating Privy user:', userData);
      const user = await apiService.createPrivyUser(userData) as User;
      console.log('Privy user created successfully:', user);
      return user;
    } catch (error) {
      console.error('Failed to create Privy user:', error);
      throw error;
    }
  }

  async getUserByPrivyId(privyUserId: string): Promise<User | null> {
    try {
      console.log('Fetching user by Privy ID:', privyUserId);
      const user = await apiService.getUserByPrivyId(privyUserId) as User | null;
      console.log('User found:', user);
      return user;
    } catch (error) {
      console.error('Failed to fetch user by Privy ID:', error);
      return null;
    }
  }

  async getUserById(userId: string): Promise<User> {
    try {
      console.log('Fetching user by ID:', userId);
      const user = await apiService.getUserById(userId) as User;
      console.log('User found:', user);
      return user;
    } catch (error) {
      console.error('Failed to fetch user by ID:', error);
      throw error;
    }
  }

  async updateUserProfile(privyUserId: string, updateData: {
    username?: string;
    profilePicture?: string;
    walletAddress?: string;
  }): Promise<User> {
    try {
      console.log('Updating user profile:', privyUserId, updateData);
      const user = await apiService.updateUserProfile(privyUserId, updateData) as User;
      console.log('User profile updated:', user);
      return user;
    } catch (error) {
      console.error('Failed to update user profile:', error);
      throw error;
    }
  }

  async getProfileByPrivyId(privyUserId: string): Promise<User> {
    try {
      console.log('Fetching profile by Privy ID:', privyUserId);
      const user = await apiService.getProfileByPrivyId(privyUserId) as User;
      console.log('Profile found:', user);
      return user;
    } catch (error) {
      console.error('Failed to fetch profile by Privy ID:', error);
      throw error;
    }
  }

  async validatePrivyUser(privyUserId: string): Promise<{ valid: boolean; user: User | null }> {
    try {
      console.log('Validating Privy user:', privyUserId);
      const result = await apiService.validatePrivyUser(privyUserId) as { valid: boolean; user: User | null };
      console.log('Validation result:', result);
      return result;
    } catch (error) {
      console.error('Failed to validate Privy user:', error);
      return { valid: false, user: null };
    }
  }

  async checkApiHealth(): Promise<boolean> {
    try {
      await apiService.healthCheck();
      return true;
    } catch (error) {
      console.error('API health check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const userService = new UserService();
export default userService;
