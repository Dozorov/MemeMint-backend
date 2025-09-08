import { IsString, IsEmail, IsOptional, MinLength } from 'class-validator';

export class CreatePrivyUserDto {
  @IsString()
  privyUserId: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(3)
  username: string;

  @IsOptional()
  @IsString()
  profilePicture?: string;

  @IsOptional()
  @IsString()
  walletAddress?: string;
}
