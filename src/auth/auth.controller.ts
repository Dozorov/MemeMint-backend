import { 
  Controller, 
  Post, 
  Body, 
  UseGuards, 
  Get, 
  Request,
  Param,
  HttpCode,
  HttpStatus 
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { User } from '../users/entities/user.entity';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}


  // Get user profile by Privy ID (primary method)
  @Get('profile/privy/:privyUserId')
  async getProfileByPrivyId(@Param('privyUserId') privyUserId: string): Promise<User> {
    return await this.authService.getProfileByPrivyId(privyUserId);
  }

  // Legacy endpoint for JWT-based profile
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req): Promise<User> {
    return await this.authService.getProfile(req.user.id);
  }

  // Validate user by Privy ID
  @Get('validate/privy/:privyUserId')
  @HttpCode(HttpStatus.OK)
  async validatePrivyUser(@Param('privyUserId') privyUserId: string): Promise<{ valid: boolean; user: User | null }> {
    try {
      const user = await this.authService.getProfileByPrivyId(privyUserId);
      return {
        valid: true,
        user,
      };
    } catch (error) {
      return {
        valid: false,
        user: null,
      };
    }
  }

  // Legacy JWT validation
  @UseGuards(JwtAuthGuard)
  @Get('validate')
  @HttpCode(HttpStatus.OK)
  async validateToken(@Request() req): Promise<{ valid: boolean; user: User }> {
    const user = await this.authService.getProfile(req.user.id);
    return {
      valid: true,
      user,
    };
  }


  @Post('privy-wallet-balance')
  async getPrivyWalletBalance(@Body() body: { walletAddress: string }): Promise<{ sol: number; pnl: number; pnlPercentage: number }> {
    return await this.authService.getPrivyWalletBalance(body.walletAddress);
  }

  @Post('link-privy-wallet')
  @UseGuards(JwtAuthGuard)
  async linkPrivyWallet(
    @Request() req,
    @Body() body: { walletAddress: string; privyUserId: string }
  ): Promise<{ success: boolean }> {
    return await this.authService.linkPrivyWallet(req.user.id, body.walletAddress, body.privyUserId);
  }

  @Post('request-airdrop')
  @UseGuards(JwtAuthGuard)
  async requestAirdrop(
    @Request() req,
    @Body() body: { walletAddress: string; amount?: number }
  ): Promise<{ success: boolean; signature?: string }> {
    return await this.authService.requestAirdrop(body.walletAddress, body.amount || 1);
  }
}
