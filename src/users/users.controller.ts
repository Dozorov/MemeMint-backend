import { Controller, Post, Body, Get, Param, Put, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreatePrivyUserDto } from './dto/create-privy-user.dto';
import { User } from './entities/user.entity';
import { PrivyService } from '../privy/privy.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly privyService: PrivyService,
  ) {}

  // Create new Privy user
  @Post('privy')
  async createPrivyUser(@Body() createPrivyUserDto: CreatePrivyUserDto): Promise<User> {
    return await this.usersService.createPrivyUser(createPrivyUserDto);
  }

  // Get user by Privy ID (primary method)
  @Get('privy/:privyUserId')
  async findByPrivyUserId(@Param('privyUserId') privyUserId: string): Promise<User | null> {
    return await this.usersService.findByPrivyUserId(privyUserId);
  }

  // Update user profile by Privy ID
  @Put('privy/:privyUserId')
  async updateUserProfile(
    @Param('privyUserId') privyUserId: string,
    @Body() updateData: {
      username?: string;
      profilePicture?: string;
      walletAddress?: string;
      walletId?: string;
    }
  ): Promise<User> {
    return await this.usersService.updateUserProfile(privyUserId, updateData);
  }

  // Get user balance from Privy API
  @Get('privy/:privyUserId/balance')
  async getUserBalance(@Param('privyUserId') privyUserId: string): Promise<{ balance: number; usdValue: number }> {
    const user = await this.usersService.findByPrivyUserId(privyUserId);
    if (!user || !user.walletId) {
      return { balance: 0, usdValue: 0 };
    }
    
    return await this.privyService.getWalletBalance(user.walletId);
  }

  // Legacy endpoint for internal ID lookup
  @Get(':id')
  async findById(@Param('id') id: string): Promise<User> {
    return await this.usersService.findById(id);
  }
}
