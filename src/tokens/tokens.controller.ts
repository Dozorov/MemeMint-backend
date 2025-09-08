import { 
  Controller, 
  Post, 
  Get,
  Body, 
  UseGuards,
  Request,
  HttpException,
  HttpStatus,
  Query
} from '@nestjs/common';
import { TokensService } from './tokens.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/user.decorator';

export interface CreateTokenDto {
  name: string;
  symbol: string;
  description?: string;
  imageUrl?: string;
  decimals: number;
  totalSupply: number;
  isPreSale?: boolean;
  preSaleEndDate?: string;
  preSalePrice?: number;
  preSaleMinInvestment?: number;
  preSaleMaxInvestment?: number;
  preSaleTarget?: number;
  tags: string[];
}

export interface TokenResponse {
  id: string;
  name: string;
  symbol: string;
  description?: string;
  imageUrl?: string;
  decimals: number;
  totalSupply: number;
  mintAddress: string;
  creatorId: string;
  creatorAddress: string;
  isPreSale: boolean;
  preSaleEndDate?: string;
  preSalePrice?: number;
  preSaleMinInvestment?: number;
  preSaleMaxInvestment?: number;
  preSaleTarget?: number;
  preSaleRaised?: number;
  tags: string[];
  verified: boolean;
  price: number;
  marketCap: number;
  volume24h: number;
  priceChange24h: number;
  createdAt: string;
  updatedAt: string;
}

@Controller('tokens')
@UseGuards(JwtAuthGuard)
export class TokensController {
  constructor(private readonly tokensService: TokensService) {}

  @Post('create')
  async createToken(
    @Body() createTokenDto: CreateTokenDto,
    @GetUser() user: any
  ): Promise<TokenResponse> {
    try {
      // Validate token creation request
      if (!createTokenDto.name || !createTokenDto.symbol) {
        throw new HttpException(
          'Token name and symbol are required',
          HttpStatus.BAD_REQUEST
        );
      }

      if (createTokenDto.symbol.length > 10) {
        throw new HttpException(
          'Token symbol must be 10 characters or less',
          HttpStatus.BAD_REQUEST
        );
      }

      if (createTokenDto.decimals < 0 || createTokenDto.decimals > 9) {
        throw new HttpException(
          'Decimals must be between 0 and 9',
          HttpStatus.BAD_REQUEST
        );
      }

      if (createTokenDto.totalSupply <= 0) {
        throw new HttpException(
          'Total supply must be greater than 0',
          HttpStatus.BAD_REQUEST
        );
      }

      return await this.tokensService.createToken(createTokenDto, user.id);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to create token: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('my-tokens')
  async getMyTokens(@GetUser() user: any): Promise<TokenResponse[]> {
    try {
      return await this.tokensService.getUserTokens(user.id);
    } catch (error) {
      throw new HttpException(
        `Failed to get user tokens: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('search')
  async searchTokens(
    @Query('query') query?: string,
    @Query('tags') tags?: string,
    @Query('verified') verified?: boolean,
    @Query('isPreSale') isPreSale?: boolean,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ): Promise<{
    tokens: TokenResponse[];
    total: number;
    hasMore: boolean;
  }> {
    try {
      const searchParams = {
        query,
        tags: tags ? tags.split(',') : undefined,
        verified,
        isPreSale,
        limit: limit || 20,
        offset: offset || 0
      };

      return await this.tokensService.searchTokens(searchParams);
    } catch (error) {
      throw new HttpException(
        `Failed to search tokens: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('trending')
  async getTrendingTokens(@Query('limit') limit?: number): Promise<TokenResponse[]> {
    try {
      return await this.tokensService.getTrendingTokens(limit || 10);
    } catch (error) {
      throw new HttpException(
        `Failed to get trending tokens: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get(':id')
  async getToken(@Query('id') id: string): Promise<TokenResponse> {
    try {
      return await this.tokensService.getTokenById(id);
    } catch (error) {
      throw new HttpException(
        `Failed to get token: ${error.message}`,
        HttpStatus.NOT_FOUND
      );
    }
  }

  @Post(':id/buy')
  async buyToken(
    @Query('id') tokenId: string,
    @Body() body: { amount: number; solAmount: number },
    @GetUser() user: any
  ): Promise<{ success: boolean; transactionId: string; tokensReceived: number }> {
    try {
      return await this.tokensService.buyToken(tokenId, body.amount, body.solAmount, user.id);
    } catch (error) {
      throw new HttpException(
        `Failed to buy token: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('deploy-to-jupiter')
  async deployToJupiter(
    @Body() body: { tokenId: string },
    @GetUser() user: any
  ): Promise<{ success: boolean; message: string }> {
    try {
      return await this.tokensService.deployToJupiter(body.tokenId, user.id);
    } catch (error) {
      throw new HttpException(
        `Failed to deploy to Jupiter: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
