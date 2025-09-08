import { CreatePrivyUserDto } from '../types/api';
import { API_CONFIG } from '../config/api';

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retryCount = 0
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      console.log(`API Request: ${config.method || 'GET'} ${url} (attempt ${retryCount + 1})`);
      
      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);
      
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`API Error: ${response.status} ${response.statusText}`, errorText);
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log(`API Response:`, data);
      
      return data;
    } catch (error) {
      console.error('API Request failed:', error);
      
      // Retry logic for network errors
      if (retryCount < API_CONFIG.RETRY_ATTEMPTS && this.shouldRetry(error)) {
        console.log(`Retrying request (${retryCount + 1}/${API_CONFIG.RETRY_ATTEMPTS})`);
        await this.delay(1000 * (retryCount + 1)); // Exponential backoff
        return this.request(endpoint, options, retryCount + 1);
      }
      
      throw error;
    }
  }

  private shouldRetry(error: any): boolean {
    // Retry on network errors, timeouts, or 5xx server errors
    return (
      error.name === 'AbortError' || // Timeout
      error.message?.includes('Network request failed') ||
      error.message?.includes('API Error: 5')
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // User endpoints
  async createPrivyUser(userData: CreatePrivyUserDto) {
    return this.request('/users/privy', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getUserByPrivyId(privyUserId: string) {
    return this.request(`/users/privy/${privyUserId}`);
  }

  async updateUserProfile(privyUserId: string, updateData: {
    username?: string;
    profilePicture?: string;
    walletAddress?: string;
  }) {
    return this.request(`/users/privy/${privyUserId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async getUserById(userId: string) {
    return this.request(`/users/${userId}`);
  }

  // Auth endpoints
  async getProfileByPrivyId(privyUserId: string) {
    return this.request(`/auth/profile/privy/${privyUserId}`);
  }

  async validatePrivyUser(privyUserId: string) {
    return this.request(`/auth/validate/privy/${privyUserId}`);
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
