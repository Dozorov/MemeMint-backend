import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { PrivyService } from '../privy/privy.service';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly privyService: PrivyService,
  ) {}

  // Get user profile by Privy ID
  async getProfileByPrivyId(privyUserId: string): Promise<User> {
    const user = await this.usersService.findByPrivyUserId(privyUserId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  // Legacy method for internal ID
  async getProfile(userId: string): Promise<User> {
    const user = await this.usersService.findById(userId);
    return user;
  }

  async getPrivyWalletBalance(walletAddress: string): Promise<{ sol: number; pnl: number; pnlPercentage: number }> {
    return await this.privyService.getSolanaBalance(walletAddress);
  }

  async linkPrivyWallet(userId: string, walletAddress: string, privyUserId: string): Promise<{ success: boolean }> {
    try {
      // Update user with Privy wallet address using the new method
      await this.usersService.updateUserProfile(privyUserId, { walletAddress });
      
      return { success: true };
    } catch (error) {
      return { success: false };
    }
  }

  async requestAirdrop(walletAddress: string, amount: number): Promise<{ success: boolean; signature?: string }> {
    try {
      const signature = await this.privyService.requestAirdrop(walletAddress, amount);
      return { 
        success: !!signature, 
        signature: signature || undefined 
      };
    } catch (error) {
      return { success: false };
    }
  }
}
