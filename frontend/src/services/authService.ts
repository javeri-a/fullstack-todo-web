import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to log requests (useful for debugging)
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to: ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle responses (useful for debugging)
api.interceptors.response.use(
  (response) => {
    console.log(`Received response from: ${response.config.url}`, response.status);
    return response;
  },
  (error) => {
    console.error(`Request failed to: ${error.config?.url}`, error.message);
    return Promise.reject(error);
  }
);

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  is_active?: boolean;
  email_verified?: boolean;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface UserResponse {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  is_active: boolean;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export const authService = {
  async login(credentialsOrEmail: LoginCredentials | string, password?: string): Promise<TokenResponse> {
    try {
      let loginCredentials: LoginCredentials;

      if (typeof credentialsOrEmail === 'string') {
        // Called with individual parameters
        loginCredentials = {
          email: credentialsOrEmail,
          password: password || ''
        };
      } else {
        // Called with object
        loginCredentials = credentialsOrEmail;
      }

      const response = await api.post<TokenResponse>('/auth/login', loginCredentials);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Login error:', error.response?.data || error.message);

        // Check if it's a network error
        if (!error.response) {
          throw new Error('Network error: Unable to connect to the server. Please make sure the backend is running.');
        }

        throw new Error(error.response?.data?.detail || 'Login failed');
      }
      throw error;
    }
  },

  async register(userDataOrEmail: RegisterData | string, password?: string, firstName?: string, lastName?: string): Promise<{user: UserResponse, token: TokenResponse}> {
    try {
      // Handle both parameter formats
      let registrationData: RegisterData;

      if (typeof userDataOrEmail === 'string') {
        // Called with individual parameters
        registrationData = {
          email: userDataOrEmail,
          password: password || '',
          first_name: firstName,
          last_name: lastName,
          is_active: true,
          email_verified: false
        };
      } else {
        // Called with object
        registrationData = {
          ...userDataOrEmail,
          is_active: userDataOrEmail.is_active ?? true,
          email_verified: userDataOrEmail.email_verified ?? false
        };
      }

      // First register the user
      const registerResponse = await api.post<UserResponse>('/auth/register', registrationData);
      const user = registerResponse.data;

      // After successful registration, automatically login to get the token
      const loginCredentials = {
        email: typeof userDataOrEmail === 'string' ? userDataOrEmail : (userDataOrEmail as RegisterData).email,
        password: password || (typeof userDataOrEmail !== 'string' ? (userDataOrEmail as RegisterData).password : '')
      };

      const loginResponse = await api.post<TokenResponse>('/auth/login', loginCredentials);
      const token = loginResponse.data;

      return { user, token };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Registration error:', error.response?.data || error.message);

        // Check if it's a network error
        if (!error.response) {
          throw new Error('Network error: Unable to connect to the server. Please make sure the backend is running.');
        }

        let errorMessage = 'Registration failed';

        // Check if it's a validation error
        if (error.response.status === 422) {
          errorMessage = 'Validation error: Please check your input. Password must be at least 8 characters long and contain uppercase, lowercase, and numeric characters.';
        } else if (error.response.data && error.response.data.detail) {
          errorMessage = error.response.data.detail;
        }

        throw new Error(errorMessage);
      }
      throw error;
    }
  },

  async logout(): Promise<void> {
    // Perform any necessary cleanup, like clearing tokens
    localStorage.removeItem('access_token');
  },

  async verifyToken(): Promise<UserResponse> {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('No token found');
      }

      // Set the token in the header for this request
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      const response = await api.get<UserResponse>('/auth/me');
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Token verification error:', error.response?.data || error.message);

        // Check if it's a network error
        if (!error.response) {
          throw new Error('Network error: Unable to connect to the server. Please make sure the backend is running.');
        }

        throw new Error(error.response?.data?.detail || 'Token verification failed');
      }
      throw error;
    }
  },
};