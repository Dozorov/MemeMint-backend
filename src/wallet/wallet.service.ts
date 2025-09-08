import { Injectable, Logger } from '@nestjs/common';
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { getAssociatedTokenAddress, getAccount } from '@solana/spl-token';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);
  private readonly connection: Connection;
  private mintAuthority: Keypair | null = null;

  constructor() {
    // Initialize Solana connection
    const endpoint = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
    this.connection = new Connection(endpoint, 'confirmed');
    
    this.initializeMintAuthority();
  }

  private async initializeMintAuthority() {
    try {
      const keyFilePath = path.join(process.cwd(), 'solana-keypair.json');
      
      if (fs.existsSync(keyFilePath)) {
        // Load existing keypair
        const keyData = JSON.parse(fs.readFileSync(keyFilePath, 'utf8'));
        this.mintAuthority = Keypair.fromSecretKey(new Uint8Array(keyData));
        this.logger.log(`Loaded existing mint authority: ${this.mintAuthority.publicKey.toBase58()}`);
      } else {
        // Create new keypair and save it
        this.mintAuthority = Keypair.generate();
        fs.writeFileSync(keyFilePath, JSON.stringify(Array.from(this.mintAuthority.secretKey)));
        this.logger.log(`Created new mint authority: ${this.mintAuthority.publicKey.toBase58()}`);
        
        // Request airdrop for devnet
        const currentEndpoint = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
        if (currentEndpoint.includes('devnet')) {
          try {
            const signature = await this.connection.requestAirdrop(
              this.mintAuthority.publicKey,
              2 * LAMPORTS_PER_SOL
            );
            await this.connection.confirmTransaction(signature);
            this.logger.log('Requested 2 SOL airdrop for mint authority');
          } catch (error) {
            this.logger.warn('Failed to request airdrop:', error.message);
          }
        }
      }
    } catch (error) {
      this.logger.error('Error initializing mint authority:', error);
      // Fallback to a temporary keypair
      this.mintAuthority = Keypair.generate();
    }
  }

  getMintAuthority(): Keypair {
    if (!this.mintAuthority) {
      throw new Error('Mint authority not initialized');
    }
    return this.mintAuthority;
  }

  getConnection(): Connection {
    return this.connection;
  }

  async getBalance(publicKey: PublicKey): Promise<number> {
    try {
      const balance = await this.connection.getBalance(publicKey);
      return balance / LAMPORTS_PER_SOL;
    } catch (error) {
      this.logger.error('Error getting balance:', error);
      return 0;
    }
  }

  async getTokenBalance(tokenMint: PublicKey, owner: PublicKey): Promise<number> {
    try {
      const tokenAddress = await getAssociatedTokenAddress(tokenMint, owner);
      const tokenAccount = await getAccount(this.connection, tokenAddress);
      return Number(tokenAccount.amount);
    } catch (error) {
      this.logger.error('Error getting token balance:', error);
      return 0;
    }
  }

  async requestAirdrop(publicKey: PublicKey, amount: number = 1): Promise<string> {
    try {
      const signature = await this.connection.requestAirdrop(
        publicKey,
        amount * LAMPORTS_PER_SOL
      );
      await this.connection.confirmTransaction(signature);
      this.logger.log(`Airdropped ${amount} SOL to ${publicKey.toBase58()}`);
      return signature;
    } catch (error) {
      this.logger.error('Error requesting airdrop:', error);
      throw error;
    }
  }
}
