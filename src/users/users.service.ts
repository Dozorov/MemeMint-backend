import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}


  // Primary method to get user by Privy ID
  async findByPrivyUserId(privyUserId: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { privyUserId } });
  }

  // Secondary lookup methods (for compatibility)
  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { username } });
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }


  async updateWalletId(userId: string, walletId: string): Promise<User> {
    const user = await this.findById(userId);
    user.walletId = walletId;
    return await this.userRepository.save(user);
  }

  async updateUserProfile(privyUserId: string, updateData: {
    username?: string;
    profilePicture?: string;
    walletAddress?: string;
    walletId?: string;
  }): Promise<User> {
    const user = await this.findByPrivyUserId(privyUserId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (updateData.username) user.username = updateData.username;
    if (updateData.profilePicture) user.profilePicture = updateData.profilePicture;
    if (updateData.walletAddress) user.walletAddress = updateData.walletAddress;
    if (updateData.walletId) user.walletId = updateData.walletId;

    return await this.userRepository.save(user);
  }

  async createPrivyUser(privyUserData: {
    privyUserId: string;
    email: string;
    username: string;
    profilePicture?: string;
    walletAddress?: string;
    walletId?: string;
  }): Promise<User> {
    const { privyUserId, email, username, profilePicture, walletAddress, walletId } = privyUserData;

    // Check if user with Privy ID already exists
    const existingPrivyUser = await this.userRepository.findOne({
      where: { privyUserId }
    });

    if (existingPrivyUser) {
      throw new ConflictException('User with this Privy ID already exists');
    }

    // Check if user with email or username already exists
    const existingUser = await this.userRepository.findOne({
      where: [
        { email },
        { username }
      ]
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictException('User with this email already exists');
      }
      if (existingUser.username === username) {
        throw new ConflictException('Username is already taken');
      }
    }

    // Create new user with Privy data
    const user = this.userRepository.create({
      email,
      username,
      privyUserId,
      profilePicture,
      walletAddress,
      walletId,
      isEmailVerified: true, // Privy handles email verification
    });

    return await this.userRepository.save(user);
  }

}
