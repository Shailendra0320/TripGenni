import { authApi } from './api.config';
import toast from 'react-hot-toast';

export const authService = {
  async register(email, password) {
    try {
      const response = await authApi.post('/api/auth/register', { email, password });
      toast.success('Registration successful! Please login.');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.response?.data?.error || 'Registration failed';
      toast.error(message);
      throw error;
    }
  },

  async login(email, password) {
    try {
      console.log('🔐 Attempting login for:', email);
      const response = await authApi.post('/api/auth/login', { email, password });
      const { accessToken, refreshToken, userId } = response.data;
      
      console.log('✅ Login successful!');
      console.log('   User ID:', userId);
      console.log('   Access Token:', accessToken ? `${accessToken.substring(0, 30)}...` : 'Missing');
      
      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('userId', userId);
      localStorage.setItem('userEmail', email);
      
      toast.success(`Welcome back, ${email}!`);
      return response.data;
    } catch (error) {
      console.error('❌ Login failed:', error.response?.data);
      const message = error.response?.data?.message || error.response?.data?.error || 'Login failed';
      toast.error(message);
      throw error;
    }
  },

  logout() {
    console.log('🚪 Logging out...');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    toast.success('Logged out successfully');
    window.location.href = '/login';
  },

  getCurrentUser() {
    return {
      userId: localStorage.getItem('userId'),
      accessToken: localStorage.getItem('accessToken'),
      email: localStorage.getItem('userEmail'),
    };
  },

  isAuthenticated() {
    const token = localStorage.getItem('accessToken');
    const userId = localStorage.getItem('userId');
    const isAuth = !!(token && userId);
    console.log('🔍 Auth check:', isAuth ? 'Authenticated' : 'Not authenticated');
    return isAuth;
  },
};

export default authService;

// import { authApi } from './api.config';
// import toast from 'react-hot-toast';

// export const authService = {
//   async register(email, password) {
//     try {
//       const response = await authApi.post('/api/auth/register', { email, password });
//       toast.success('Registration successful! Please login.');
//       return response.data;
//     } catch (error) {
//       toast.error(error.response?.data?.message || 'Registration failed');
//       throw error;
//     }
//   },

//   async login(email, password) {
//     try {
//       const response = await authApi.post('/api/auth/login', { email, password });
//       const { accessToken, refreshToken, userId } = response.data;
      
//       localStorage.setItem('accessToken', accessToken);
//       localStorage.setItem('refreshToken', refreshToken);
//       localStorage.setItem('userId', userId);
//       localStorage.setItem('userEmail', email); // Store email for display
      
//       toast.success('Login successful!');
//       return response.data;
//     } catch (error) {
//       toast.error(error.response?.data?.message || 'Login failed');
//       throw error;
//     }
//   },

//   logout() {
//     localStorage.removeItem('accessToken');
//     localStorage.removeItem('refreshToken');
//     localStorage.removeItem('userId');
//     localStorage.removeItem('userEmail');
//     toast.success('Logged out successfully');
//     window.location.href = '/login';
//   },

//   getCurrentUser() {
//     return {
//       userId: localStorage.getItem('userId'),
//       accessToken: localStorage.getItem('accessToken'),
//       email: localStorage.getItem('userEmail'),
//     };
//   },

//   isAuthenticated() {
//     return !!localStorage.getItem('accessToken');
//   },
// };

// export default authService;



// import { authApi } from './api.config';
// import toast from 'react-hot-toast';

// export const authService = {
//   async register(email, password) {
//     try {
//       const response = await authApi.post('/api/auth/register', { email, password });
//       toast.success('Registration successful! Please login.');
//       return response.data;
//     } catch (error) {
//       toast.error(error.response?.data?.message || 'Registration failed');
//       throw error;
//     }
//   },

//   async login(email, password) {
//     try {
//       const response = await authApi.post('/api/auth/login', { email, password });
//       const { accessToken, refreshToken, userId } = response.data;
      
//       localStorage.setItem('accessToken', accessToken);
//       localStorage.setItem('refreshToken', refreshToken);
//       localStorage.setItem('userId', userId);
      
//       toast.success('Login successful!');
//       return response.data;
//     } catch (error) {
//       toast.error(error.response?.data?.message || 'Login failed');
//       throw error;
//     }
//   },

//   logout() {
//     localStorage.removeItem('accessToken');
//     localStorage.removeItem('refreshToken');
//     localStorage.removeItem('userId');
//     toast.success('Logged out successfully');
//   },

//   getCurrentUser() {
//     return {
//       userId: localStorage.getItem('userId'),
//       accessToken: localStorage.getItem('accessToken'),
//     };
//   },

//   isAuthenticated() {
//     return !!localStorage.getItem('accessToken');
//   },
// };