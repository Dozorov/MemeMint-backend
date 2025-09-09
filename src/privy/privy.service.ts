import { Injectable, Logger } from '@nestjs/common';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';

@Injectable()
export class PrivyService {
  private readonly logger = new Logger(PrivyService.name);
  private readonly privySecret = process.env.PRIVY_SECRET || '42tnGhTPeMyLY8JCN38LBvd9fZwtwSgyw22f88ASccqp2ouuhkkPh5gUNxEEar31WniAKoJcera4Xr4oXBbWF2vb';
  private readonly connection: Connection;

  constructor() {
    const endpoint = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
    this.connection = new Connection(endpoint, 'confirmed');
  }

  /**
   * Verify Privy JWT token
   */
  async verifyPrivyToken(token: string): Promise<{ valid: boolean; userId?: string; walletAddress?: string }> {
    try {
      // In production, you'd verify the JWT with Privy's API
      // For now, we'll simulate verification
      
      const response = await fetch('https://auth.privy.io/api/v1/verify', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.privySecret}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token })
      });

      if (response.ok) {
        const data = await response.json();
        return {
          valid: true,
          userId: data.userId,
          walletAddress: data.walletAddress
        };
      }

      return { valid: false };
    } catch (error) {
      this.logger.error('Error verifying Privy token:', error);
      return { valid: false };
    }
  }

  /**
   * Get wallet balance from Privy API
   */
  async getWalletBalance(walletId: string, asset: string = 'sol', chain: string = 'solana'): Promise<{ balance: number; usdValue: number }> {
    try {
      const response = await fetch(`https://api.privy.io/v1/wallets/${walletId}/balance?asset=${asset}&chain=${chain}&include_currency=usd`, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${process.env.PRIVY_APP_ID}:${this.privySecret}`).toString('base64')}`,
          'privy-app-id': process.env.PRIVY_APP_ID || '',
        },
      });

      if (!response.ok) {
        this.logger.error(`Failed to fetch balance for wallet ${walletId}: ${response.status} ${response.statusText}`);
        return { balance: 0, usdValue: 0 };
      }

      const data = await response.json();
      
      if (data.balances && data.balances.length > 0) {
        const balance = data.balances[0];
        const solBalance = parseFloat(balance.display_values?.sol || '0');
        const usdValue = parseFloat(balance.display_values?.usd || '0');
        
        this.logger.log(`Balance for wallet ${walletId}: ${solBalance} SOL ($${usdValue})`);
        
        return { balance: solBalance, usdValue };
      }

      return { balance: 0, usdValue: 0 };
    } catch (error) {
      this.logger.error(`Error getting balance for wallet ${walletId}:`, error);
      return { balance: 0, usdValue: 0 };
    }
  }

  /**
   * Get Solana balance for a wallet address
   */
  async getSolanaBalance(walletAddress: string): Promise<{ sol: number; pnl: number; pnlPercentage: number }> {
    try {
      const publicKey = new PublicKey(walletAddress);
      const balance = await this.connection.getBalance(publicKey);
      const solBalance = balance / LAMPORTS_PER_SOL;

      // Calculate P&L (simplified - in production you'd track actual trades)
      const initialBalance = 1.0; // Assume 1 SOL initial
      const pnl = solBalance - initialBalance;
      const pnlPercentage = initialBalance > 0 ? (pnl / initialBalance) * 100 : 0;

      this.logger.log(`Balance for ${walletAddress}: ${solBalance} SOL`);

      return {
        sol: solBalance,
        pnl,
        pnlPercentage
      };
    } catch (error) {
      this.logger.error(`Error getting balance for ${walletAddress}:`, error);
      return { sol: 0, pnl: 0, pnlPercentage: 0 };
    }
  }

  /**
   * Link Privy wallet to user account
   */
  async linkWalletToUser(userId: string, walletAddress: string): Promise<boolean> {
    try {
      // This would update the user's record with their Privy wallet address
      // The actual linking logic would be implemented in the users service
      this.logger.log(`Linking wallet ${walletAddress} to user ${userId}`);
      return true;
    } catch (error) {
      this.logger.error('Error linking wallet to user:', error);
      return false;
    }
  }

  /**
   * Request airdrop for devnet testing
   */
  async requestAirdrop(walletAddress: string, amount: number = 1): Promise<string | null> {
    try {
      if (!process.env.SOLANA_RPC_URL?.includes('devnet')) {
        throw new Error('Airdrop only available on devnet');
      }

      const publicKey = new PublicKey(walletAddress);
      const signature = await this.connection.requestAirdrop(
        publicKey,
        amount * LAMPORTS_PER_SOL
      );

      await this.connection.confirmTransaction(signature);
      this.logger.log(`Airdropped ${amount} SOL to ${walletAddress}`);
      
      return signature;
    } catch (error) {
      this.logger.error(`Error requesting airdrop for ${walletAddress}:`, error);
      return null;
    }
  }

  /**
   * Validate Solana wallet address format
   */
  isValidSolanaAddress(address: string): boolean {
    try {
      new PublicKey(address);
      return true;
    } catch {
      return false;
    }
  }
}
