import axios from 'axios';
import toast from 'react-hot-toast';

const API_CONFIG = {
  auth: import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8085',
  user: import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:8082',
  trip: import.meta.env.VITE_TRIP_SERVICE_URL || 'http://localhost:8083',
  notification: import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8084',
  ai: import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8089',
};

export const authApi = axios.create({ baseURL: API_CONFIG.auth });
export const userApi = axios.create({ baseURL: API_CONFIG.user });
export const tripApi = axios.create({ baseURL: API_CONFIG.trip });
export const notificationApi = axios.create({ baseURL: API_CONFIG.notification });
export const aiApi = axios.create({ baseURL: API_CONFIG.ai });

// Track if a refresh is already in progress to avoid parallel refresh calls
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const forceLogout = () => {
  console.log('🔒 Force logout triggered');
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userId');
  localStorage.removeItem('userEmail');
  toast.error('Session expired. Please login again.');
  setTimeout(() => {
    window.location.href = '/login';
  }, 1000);
};

const addInterceptors = (api) => {
  // Request: attach access token
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('accessToken');
      const userId = localStorage.getItem('userId');
      
      console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
      console.log(`   User ID: ${userId || 'Not found'}`);
      console.log(`   Token: ${token ? `${token.substring(0, 30)}...` : 'Missing'}`);
      
      if (token) {
        // Clean the token (remove any quotes if present)
        const cleanToken = token.replace(/["']/g, '');
        config.headers.Authorization = `Bearer ${cleanToken}`;
        console.log('   ✅ Authorization header added');
      } else {
        console.warn('   ⚠️ No accessToken found in localStorage');
      }
      
      // Log request data for debugging (but hide sensitive info)
      if (config.data && (config.method === 'put' || config.method === 'post')) {
        const logData = { ...config.data };
        if (logData.password) logData.password = '***HIDDEN***';
        console.log('   📦 Request data:', logData);
      }
      
      return config;
    },
    (error) => {
      console.error('Request interceptor error:', error);
      return Promise.reject(error);
    }
  );

  // Response: handle 401 & 403 with token refresh
  api.interceptors.response.use(
    (response) => {
      console.log(`📥 ${response.config.method?.toUpperCase()} ${response.config.url} - Status: ${response.status}`);
      return response;
    },
    async (error) => {
      const originalRequest = error.config;
      const status = error.response?.status;
      const errorData = error.response?.data;
      
      // Log error details
      console.error(`❌ API Error ${status}: ${originalRequest?.url}`);
      console.error('   Error details:', errorData);
      
      // Handle 403 Forbidden - JWT not matching
      if (status === 403) {
        console.error('🔒 403 Forbidden - This usually means:');
        console.error('   1. The trip does not belong to this user');
        console.error('   2. The JWT token is invalid or expired');
        console.error('   3. The user ID in token does not match trip owner');
        
        const errorMessage = typeof errorData === 'string' ? errorData : errorData?.message || errorData?.error || '';
        
        if (errorMessage.includes('JWT') || errorMessage.includes('token') || errorMessage.includes('match')) {
          console.error('   Token mismatch detected');
          // Don't force logout immediately, just show error
          return Promise.reject(error);
        }
      }

      // Only attempt refresh on 401, and only once per request
      if (status !== 401 || originalRequest._retry) {
        return Promise.reject(error);
      }

      // If a refresh is already happening, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');

        if (!refreshToken) {
          forceLogout();
          return Promise.reject(error);
        }

        // Call your auth service refresh endpoint
        const response = await axios.post(
          `${API_CONFIG.auth}/api/auth/refresh`,
          { refreshToken }
        );

        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);

        // Retry all queued requests with new token
        processQueue(null, accessToken);

        // Retry the original request
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        forceLogout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
  );
};

// Add interceptors to all APIs
[authApi, userApi, tripApi, notificationApi, aiApi].forEach(addInterceptors);

export default {
  authApi,
  userApi,
  tripApi,
  notificationApi,
  aiApi
};





// import axios from 'axios';

// const API_CONFIG = {
//   auth: import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8085',
//   user: import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:8082',
//   trip: import.meta.env.VITE_TRIP_SERVICE_URL || 'http://localhost:8083',
//   notification: import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8084',
//   ai: import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8089',
// };

// export const authApi = axios.create({ baseURL: API_CONFIG.auth });
// export const userApi = axios.create({ baseURL: API_CONFIG.user });
// export const tripApi = axios.create({ baseURL: API_CONFIG.trip });
// export const notificationApi = axios.create({ baseURL: API_CONFIG.notification });
// export const aiApi = axios.create({ baseURL: API_CONFIG.ai });

// // Track if a refresh is already in progress to avoid parallel refresh calls
// let isRefreshing = false;
// let failedQueue = [];

// const processQueue = (error, token = null) => {
//   failedQueue.forEach((prom) => {
//     if (error) {
//       prom.reject(error);
//     } else {
//       prom.resolve(token);
//     }
//   });
//   failedQueue = [];
// };

// const forceLogout = () => {
//   console.log('🔒 Force logout triggered');
//   localStorage.removeItem('accessToken');
//   localStorage.removeItem('refreshToken');
//   localStorage.removeItem('userId');
//   localStorage.removeItem('userEmail');
//   toast.error('Session expired. Please login again.');
//   setTimeout(() => {
//     window.location.href = '/login';
//   }, 1000);
// };

// const addInterceptors = (api) => {
//   // Request: attach access token
//   api.interceptors.request.use(
//     (config) => {
//       const token = localStorage.getItem('accessToken');
//       const userId = localStorage.getItem('userId');
      
//       console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
//       console.log(`   User ID: ${userId || 'Not found'}`);
//       console.log(`   Token: ${token ? `${token.substring(0, 30)}...` : 'Missing'}`);
      
//       if (token) {
//         // Clean the token (remove any quotes if present)
//         const cleanToken = token.replace(/["']/g, '');
//         config.headers.Authorization = `Bearer ${cleanToken}`;
//         console.log('   ✅ Authorization header added');
//       } else {
//         console.warn('   ⚠️ No accessToken found in localStorage');
//       }
//       return config;
//     },
//     (error) => {
//       console.error('Request interceptor error:', error);
//       return Promise.reject(error);
//     }
//   );

//   // Response: handle 401 & 403 with token refresh
//   api.interceptors.response.use(
//     (response) => {
//       console.log(`📥 ${response.config.method?.toUpperCase()} ${response.config.url} - Status: ${response.status}`);
//       return response;
//     },
//     async (error) => {
//       const originalRequest = error.config;
//       const status = error.response?.status;
//       const errorData = error.response?.data;
      
//       // Log error details
//       console.error(`❌ API Error ${status}: ${originalRequest?.url}`);
//       console.error('   Error details:', errorData);
      
//       // Handle 403 Forbidden - JWT not matching
//       if (status === 403) {
//         console.error('🔒 403 Forbidden - This usually means:');
//         console.error('   1. The trip does not belong to this user');
//         console.error('   2. The JWT token is invalid or expired');
//         console.error('   3. The user ID in token does not match trip owner');
        
//         const errorMessage = typeof errorData === 'string' ? errorData : errorData?.message || errorData?.error || '';
        
//         if (errorMessage.includes('JWT') || errorMessage.includes('token') || errorMessage.includes('match')) {
//           console.error('   Token mismatch detected');
//           // Don't force logout immediately, just show error
//           return Promise.reject(error);
//         }
//       }

//       // Only attempt refresh on 401, and only once per request
//       if (status !== 401 || originalRequest._retry) {
//         return Promise.reject(error);
//       }

//       // If a refresh is already happening, queue this request
//       if (isRefreshing) {
//         return new Promise((resolve, reject) => {
//           failedQueue.push({ resolve, reject });
//         })
//           .then((token) => {
//             originalRequest.headers.Authorization = `Bearer ${token}`;
//             return api(originalRequest);
//           })
//           .catch((err) => Promise.reject(err));
//       }

//       originalRequest._retry = true;
//       isRefreshing = true;

//       try {
//         const refreshToken = localStorage.getItem('refreshToken');

//         if (!refreshToken) {
//           forceLogout();
//           return Promise.reject(error);
//         }

//         // Call your auth service refresh endpoint
//         const response = await axios.post(
//           `${API_CONFIG.auth}/api/auth/refresh`,
//           { refreshToken }
//         );

//         const { accessToken } = response.data;
//         localStorage.setItem('accessToken', accessToken);

//         // Retry all queued requests with new token
//         processQueue(null, accessToken);

//         // Retry the original request
//         originalRequest.headers.Authorization = `Bearer ${accessToken}`;
//         return api(originalRequest);
//       } catch (refreshError) {
//         processQueue(refreshError, null);
//         forceLogout();
//         return Promise.reject(refreshError);
//       } finally {
//         isRefreshing = false;
//       }
//     }
//   );
// };

// // Add interceptors to all APIs
// [authApi, userApi, tripApi, notificationApi, aiApi].forEach(addInterceptors);

// export default {
//   authApi,
//   userApi,
//   tripApi,
//   notificationApi,
//   aiApi
// };




// import axios from 'axios';

// const API_CONFIG = {
//   auth: import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8085',
//   user: import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:8082',
//   trip: import.meta.env.VITE_TRIP_SERVICE_URL || 'http://localhost:8083',
//   notification: import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8084',
//   ai: import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8089',
// };

// export const authApi = axios.create({ baseURL: API_CONFIG.auth });
// export const userApi = axios.create({ baseURL: API_CONFIG.user });
// export const tripApi = axios.create({ baseURL: API_CONFIG.trip });
// export const notificationApi = axios.create({ baseURL: API_CONFIG.notification });
// export const aiApi = axios.create({ baseURL: API_CONFIG.ai });

// // Track if a refresh is already in progress to avoid parallel refresh calls
// let isRefreshing = false;
// let failedQueue = [];

// const processQueue = (error, token = null) => {
//   failedQueue.forEach((prom) => {
//     if (error) {
//       prom.reject(error);
//     } else {
//       prom.resolve(token);
//     }
//   });
//   failedQueue = [];
// };

// const forceLogout = () => {
//   localStorage.removeItem('accessToken');
//   localStorage.removeItem('refreshToken');
//   localStorage.removeItem('userId');
//   window.location.href = '/login';
// };

// const addInterceptors = (api) => {
//   // Request: attach access token
//   api.interceptors.request.use(
//     (config) => {
//       const token = localStorage.getItem('accessToken');
//       if (token) {
//         config.headers.Authorization = `Bearer ${token}`;
//       }
//       return config;
//     },
//     (error) => Promise.reject(error)
//   );

//   // Response: handle 401 with token refresh
//   api.interceptors.response.use(
//     (response) => response,
//     async (error) => {
//       const originalRequest = error.config;

//       // Only attempt refresh on 401, and only once per request
//       if (error.response?.status !== 401 || originalRequest._retry) {
//         return Promise.reject(error);
//       }

//       // If a refresh is already happening, queue this request
//       if (isRefreshing) {
//         return new Promise((resolve, reject) => {
//           failedQueue.push({ resolve, reject });
//         })
//           .then((token) => {
//             originalRequest.headers.Authorization = `Bearer ${token}`;
//             return api(originalRequest);
//           })
//           .catch((err) => Promise.reject(err));
//       }

//       originalRequest._retry = true;
//       isRefreshing = true;

//       try {
//         const refreshToken = localStorage.getItem('refreshToken');

//         if (!refreshToken) {
//           forceLogout();
//           return Promise.reject(error);
//         }

//         // Call your auth service refresh endpoint
//         const response = await axios.post(
//           `${API_CONFIG.auth}/api/auth/refresh`,
//           { refreshToken }
//         );

//         const { accessToken } = response.data;
//         localStorage.setItem('accessToken', accessToken);

//         // Retry all queued requests with new token
//         processQueue(null, accessToken);

//         // Retry the original request
//         originalRequest.headers.Authorization = `Bearer ${accessToken}`;
//         return api(originalRequest);
//       } catch (refreshError) {
//         processQueue(refreshError, null);
//         forceLogout();
//         return Promise.reject(refreshError);
//       } finally {
//         isRefreshing = false;
//       }
//     }
//   );
// };

// [authApi, userApi, tripApi, notificationApi, aiApi].forEach(addInterceptors);

// export default {
//   authApi,
//   userApi,
//   tripApi,
//   notificationApi,
//   aiApi
// };






// import axios from 'axios';

// const BASE_URL = import.meta.env.VITE_API_GATEWAY_URL || "http://localhost:9090";

// export const authApi = axios.create({ baseURL: BASE_URL });
// export const userApi = axios.create({ baseURL: BASE_URL });
// export const tripApi = axios.create({ baseURL: BASE_URL });
// export const notificationApi = axios.create({ baseURL: BASE_URL });
// export const aiApi = axios.create({ baseURL: BASE_URL });

// // Token Interceptor
// const addTokenInterceptor = (api) => {
//   api.interceptors.request.use((config) => {
//     const token = localStorage.getItem('accessToken');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   });
// };

// [authApi, userApi, tripApi, notificationApi, aiApi]
//   .forEach(api => addTokenInterceptor(api));

// import axios from 'axios';

// const API_CONFIG = {
//   // auth: import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8085',
//   // user: import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:8082',
//   // trip: import.meta.env.VITE_TRIP_SERVICE_URL || 'http://localhost:8083',
//   // notification: import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8084',
//   // ai: import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8085',
//   auth: import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8085',
//   user: import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:8082',
  
//   // CHANGED: Match the 8083 port from your error logs
//   trip: import.meta.env.VITE_TRIP_SERVICE_URL || 'http://localhost:8083', 
  
//   notification: import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8084',
//   ai: import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8089',
// };

// // Create axios instances for each service
// export const authApi = axios.create({ baseURL: API_CONFIG.auth });
// export const userApi = axios.create({ baseURL: API_CONFIG.user });
// export const tripApi = axios.create({ baseURL: API_CONFIG.trip });
// export const notificationApi = axios.create({ baseURL: API_CONFIG.notification });
// export const aiApi = axios.create({ baseURL: API_CONFIG.ai });

// // Add token to requests
// const addTokenInterceptor = (api) => {
//   api.interceptors.request.use((config) => {
//     // Ensure 'accessToken' is exactly what you see in LocalStorage
//     const token = localStorage.getItem('accessToken');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   }, (error) => {
//     return Promise.reject(error);
//   });
// };

// // Apply to all instances
// [authApi, userApi, tripApi, notificationApi, aiApi].forEach(api => addTokenInterceptor(api));



// // import axios from 'axios';

// // const BASE_URL = import.meta.env.VITE_API_GATEWAY_URL || "http://localhost:9090";

// // export const authApi = axios.create({ baseURL: BASE_URL });
// // export const userApi = axios.create({ baseURL: BASE_URL });
// // export const tripApi = axios.create({ baseURL: BASE_URL });
// // export const notificationApi = axios.create({ baseURL: BASE_URL });
// // export const aiApi = axios.create({ baseURL: BASE_URL });

// // // Token Interceptor
// // const addTokenInterceptor = (api) => {
// //   api.interceptors.request.use((config) => {
// //     const token = localStorage.getItem('accessToken');
// //     if (token) {
// //       config.headers.Authorization = `Bearer ${token}`;
// //     }
// //     return config;
// //   });
// // };

// // [authApi, userApi, tripApi, notificationApi, aiApi]
// //   .forEach(api => addTokenInterceptor(api));

// import axios from 'axios';

// const API_CONFIG = {
//   // auth: import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8085',
//   // user: import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:8082',
//   // trip: import.meta.env.VITE_TRIP_SERVICE_URL || 'http://localhost:8083',
//   // notification: import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8084',
//   // ai: import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8085',
//     auth: import.meta.env.VITE_AUTH_SERVICE_URL || 'http://localhost:8085',
//   user: import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:8082',
//   trip: import.meta.env.VITE_TRIP_SERVICE_URL || 'http://localhost:8083',
//   //trip: import.meta.env.VITE_TRIP_SERVICE_URL || 'http://localhost:9090',
//   notification: import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:8084',
//   ai: import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8089',
// };

// // Create axios instances for each service
// export const authApi = axios.create({ baseURL: API_CONFIG.auth });
// export const userApi = axios.create({ baseURL: API_CONFIG.user });
// export const tripApi = axios.create({ baseURL: API_CONFIG.trip });
// export const notificationApi = axios.create({ baseURL: API_CONFIG.notification });
// export const aiApi = axios.create({ baseURL: API_CONFIG.ai });

// // Add token to requests
// const addTokenInterceptor = (api) => {
//   api.interceptors.request.use((config) => {
//     const token = localStorage.getItem('accessToken');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   });
// };

// addTokenInterceptor(authApi);
// addTokenInterceptor(userApi);
// addTokenInterceptor(tripApi);
// addTokenInterceptor(notificationApi);
// addTokenInterceptor(aiApi);