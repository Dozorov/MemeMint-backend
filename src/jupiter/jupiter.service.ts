import { Injectable, Logger } from '@nestjs/common';
import fetch from 'cross-fetch';

export interface JupiterQuote {
  inputMint: string;
  inAmount: string;
  outputMint: string;
  outAmount: string;
  otherAmountThreshold: string;
  swapMode: string;
  slippageBps: number;
  platformFee?: {
    amount: string;
    feeBps: number;
  };
  priceImpactPct: string;
  routePlan: Array<{
    swapInfo: {
      ammKey: string;
      label: string;
      inputMint: string;
      outputMint: string;
      inAmount: string;
      outAmount: string;
      feeAmount: string;
      feeMint: string;
    };
    percent: number;
  }>;
  contextSlot: number;
  timeTaken: number;
}

export interface SwapResponse {
  swapTransaction: string;
  lastValidBlockHeight: number;
  prioritizationFeeLamports: number;
}

@Injectable()
export class JupiterService {
  private readonly logger = new Logger(JupiterService.name);
  private readonly jupiterApiKey = process.env.JUPITER_API_KEY || '46932925-89ad-41bc-9dc6-3c9ed3d46859';
  private readonly jupiterBaseUrl = process.env.JUPITER_API_URL || 'https://api.jup.ag/ultra';

  async getQuote(quoteRequest: {
    inputMint: string;
    outputMint: string;
    amount: number;
    slippageBps?: number;
  }): Promise<JupiterQuote> {
    try {
      const {
        inputMint,
        outputMint,
        amount,
        slippageBps = 50
      } = quoteRequest;

      const params = new URLSearchParams({
        inputMint,
        outputMint,
        amount: amount.toString(),
        slippageBps: slippageBps.toString(),
        onlyDirectRoutes: 'false',
        asLegacyTransaction: 'false'
      });

      const response = await fetch(`${this.jupiterBaseUrl}/quote?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.jupiterApiKey}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`Jupiter API error: ${response.status} - ${errorText}`);
        throw new Error(`Jupiter API error: ${response.statusText}`);
      }

      const quote = await response.json();
      this.logger.log(`Successfully got quote for ${inputMint} -> ${outputMint}`);
      return quote;
    } catch (error) {
      this.logger.error('Error getting Jupiter quote:', error);
      throw error;
    }
  }

  async getEnhancedQuote(quoteRequest: {
    inputMint: string;
    outputMint: string;
    amount: number;
    slippageBps?: number;
    maxAccounts?: number;
    platformFeeBps?: number;
    excludeDexes?: string[];
  }): Promise<JupiterQuote> {
    try {
      const {
        inputMint,
        outputMint,
        amount,
        slippageBps = 50,
        maxAccounts = 20,
        platformFeeBps = 0,
        excludeDexes = []
      } = quoteRequest;

      const params = new URLSearchParams({
        inputMint,
        outputMint,
        amount: amount.toString(),
        slippageBps: slippageBps.toString(),
        maxAccounts: maxAccounts.toString(),
        platformFeeBps: platformFeeBps.toString(),
        onlyDirectRoutes: 'false',
        asLegacyTransaction: 'false'
      });

      if (excludeDexes.length > 0) {
        params.append('excludeDexes', excludeDexes.join(','));
      }

      const response = await fetch(`${this.jupiterBaseUrl}/quote?${params}`, {
        headers: {
          'Authorization': `Bearer ${this.jupiterApiKey}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`Jupiter Enhanced API error: ${response.status} - ${errorText}`);
        throw new Error(`Jupiter Enhanced API error: ${response.statusText}`);
      }

      const quote = await response.json();
      this.logger.log(`Successfully got enhanced quote for ${inputMint} -> ${outputMint}`);
      return quote;
    } catch (error) {
      this.logger.error('Error getting enhanced Jupiter quote:', error);
      throw error;
    }
  }

  async getSwapTransaction(swapRequest: {
    quoteResponse: JupiterQuote;
    userPublicKey: string;
    wrapAndUnwrapSol?: boolean;
    useSharedAccounts?: boolean;
    feeAccount?: string;
    computeUnitPriceMicroLamports?: number;
    asLegacyTransaction?: boolean;
    useTokenLedger?: boolean;
    destinationTokenAccount?: string;
  }): Promise<SwapResponse> {
    try {
      const {
        quoteResponse,
        userPublicKey,
        wrapAndUnwrapSol = true,
        useSharedAccounts = true,
        asLegacyTransaction = false,
        ...options
      } = swapRequest;

      const requestBody = {
        quoteResponse,
        userPublicKey,
        wrapAndUnwrapSol,
        useSharedAccounts,
        asLegacyTransaction,
        ...options
      };

      const response = await fetch(`${this.jupiterBaseUrl}/swap`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.jupiterApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`Jupiter Swap API error: ${response.status} - ${errorText}`);
        throw new Error(`Jupiter Swap API error: ${response.statusText}`);
      }

      const swapResponse = await response.json();
      this.logger.log(`Successfully got swap transaction for user ${userPublicKey}`);
      return swapResponse;
    } catch (error) {
      this.logger.error('Error getting swap transaction:', error);
      throw error;
    }
  }

  async getRouteAnalysis(
    inputMint: string,
    outputMint: string,
    amount: number
  ): Promise<{
    priceImpact: number;
    routeCount: number;
    bestRoute: string;
    estimatedGas: number;
  }> {
    try {
      const quote = await this.getEnhancedQuote({
        inputMint,
        outputMint,
        amount
      });

      const analysis = {
        priceImpact: parseFloat(quote.priceImpactPct || '0'),
        routeCount: quote.routePlan?.length || 0,
        bestRoute: quote.routePlan?.[0]?.swapInfo?.label || 'Unknown',
        estimatedGas: 5000 // Estimated gas units
      };

      this.logger.log(`Route analysis completed for ${inputMint} -> ${outputMint}`);
      return analysis;
    } catch (error) {
      this.logger.error('Error getting route analysis:', error);
      return {
        priceImpact: 0,
        routeCount: 0,
        bestRoute: 'Unknown',
        estimatedGas: 5000
      };
    }
  }

  async getTokenPrice(tokenMint: string): Promise<number> {
    try {
      // Use Jupiter price API or get quote against USDC
      const usdcMint = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'; // USDC mint
      const amount = 1000000; // 1 token with 6 decimals

      const quote = await this.getQuote({
        inputMint: tokenMint,
        outputMint: usdcMint,
        amount
      });

      const price = parseInt(quote.outAmount) / 1000000; // Convert back to USDC
      this.logger.log(`Got price for token ${tokenMint}: $${price}`);
      return price;
    } catch (error) {
      this.logger.error(`Error getting token price for ${tokenMint}:`, error);
      return 0;
    }
  }

  async getAvailableTokens(): Promise<any[]> {
    try {
      const response = await fetch(`${this.jupiterBaseUrl}/tokens`, {
        headers: {
          'Authorization': `Bearer ${this.jupiterApiKey}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error(`Jupiter tokens API error: ${response.statusText}`);
      }

      const tokens = await response.json();
      this.logger.log(`Retrieved ${tokens.length} available tokens`);
      return tokens;
    } catch (error) {
      this.logger.error('Error getting available tokens:', error);
      return [];
    }
  }

  async isTokenTradeable(tokenMint: string): Promise<boolean> {
    try {
      const tokens = await this.getAvailableTokens();
      const tradeable = tokens.some(token => token.address === tokenMint);
      this.logger.log(`Token ${tokenMint} tradeable: ${tradeable}`);
      return tradeable;
    } catch (error) {
      this.logger.error(`Error checking token tradeability for ${tokenMint}:`, error);
      return false;
    }
  }
}
