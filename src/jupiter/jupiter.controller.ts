import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Query, 
  UseGuards,
  HttpException,
  HttpStatus
} from '@nestjs/common';
import { JupiterService } from './jupiter.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

export interface QuoteRequestDto {
  inputMint: string;
  outputMint: string;
  amount: number;
  slippageBps?: number;
  maxAccounts?: number;
  platformFeeBps?: number;
  excludeDexes?: string[];
}

export interface SwapRequestDto {
  quoteResponse: any;
  userPublicKey: string;
  wrapAndUnwrapSol?: boolean;
  useSharedAccounts?: boolean;
  feeAccount?: string;
  computeUnitPriceMicroLamports?: number;
  asLegacyTransaction?: boolean;
  useTokenLedger?: boolean;
  destinationTokenAccount?: string;
}

@Controller('jupiter')
@UseGuards(JwtAuthGuard)
export class JupiterController {
  constructor(private readonly jupiterService: JupiterService) {}

  @Post('quote')
  async getQuote(@Body() quoteRequest: QuoteRequestDto) {
    try {
      return await this.jupiterService.getQuote(quoteRequest);
    } catch (error) {
      throw new HttpException(
        `Failed to get Jupiter quote: ${error.message}`,
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Post('enhanced-quote')
  async getEnhancedQuote(@Body() quoteRequest: QuoteRequestDto) {
    try {
      return await this.jupiterService.getEnhancedQuote(quoteRequest);
    } catch (error) {
      throw new HttpException(
        `Failed to get enhanced Jupiter quote: ${error.message}`,
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Post('swap')
  async getSwapTransaction(@Body() swapRequest: SwapRequestDto) {
    try {
      return await this.jupiterService.getSwapTransaction(swapRequest);
    } catch (error) {
      throw new HttpException(
        `Failed to get swap transaction: ${error.message}`,
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Post('route-analysis')
  async getRouteAnalysis(
    @Body() body: { inputMint: string; outputMint: string; amount: number }
  ) {
    try {
      return await this.jupiterService.getRouteAnalysis(
        body.inputMint,
        body.outputMint,
        body.amount
      );
    } catch (error) {
      throw new HttpException(
        `Failed to get route analysis: ${error.message}`,
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Get('tokens')
  async getAvailableTokens() {
    try {
      return await this.jupiterService.getAvailableTokens();
    } catch (error) {
      throw new HttpException(
        `Failed to get available tokens: ${error.message}`,
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Get('token-price')
  async getTokenPrice(@Query('mint') tokenMint: string) {
    try {
      if (!tokenMint) {
        throw new HttpException('Token mint is required', HttpStatus.BAD_REQUEST);
      }
      
      const price = await this.jupiterService.getTokenPrice(tokenMint);
      return { mint: tokenMint, price };
    } catch (error) {
      throw new HttpException(
        `Failed to get token price: ${error.message}`,
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Post('check-tradeable')
  async isTokenTradeable(@Body() body: { tokenMint: string }) {
    try {
      const tradeable = await this.jupiterService.isTokenTradeable(body.tokenMint);
      return { mint: body.tokenMint, tradeable };
    } catch (error) {
      throw new HttpException(
        `Failed to check token tradeability: ${error.message}`,
        HttpStatus.BAD_REQUEST
      );
    }
  }
}
