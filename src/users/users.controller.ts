import { Controller, Post, Body, Get, Param, Put, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreatePrivyUserDto } from './dto/create-privy-user.dto';
import { User } from './entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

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
    }
  ): Promise<User> {
    return await this.usersService.updateUserProfile(privyUserId, updateData);
  }

  // Legacy endpoint for internal ID lookup
  @Get(':id')
  async findById(@Param('id') id: string): Promise<User> {
    return await this.usersService.findById(id);
  }
}
