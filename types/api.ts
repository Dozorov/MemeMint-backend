export interface CreatePrivyUserDto {
  privyUserId: string;
  email: string;
  username: string;
  profilePicture?: string;
  walletAddress?: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  privyUserId?: string;
  profilePicture?: string;
  walletAddress?: string;
  balance: number;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  status: number;
  details?: any;
}
