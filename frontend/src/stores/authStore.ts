import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types/user';
import authService, { LoginRequest } from '../services/authService';
import socketService from '../services/socketService';

/**
 * Auth Store State
 */
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  clearError: () => void;
  loadUser: () => Promise<void>;
}

/**
 * Zustand Auth Store
 * Manages authentication state and actions
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      /**
       * Login with credentials
       */
      login: async (credentials: LoginRequest) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await authService.login(credentials);
          
          if (response.success && response.user) {
            set({
              user: response.user,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            
            // Connect to WebSocket after successful login
            socketService.connect();
            
            console.log('[AuthStore] Login successful:', response.user.email);
          } else {
            throw new Error(response.message || 'Login failed');
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Login failed';
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: errorMessage,
          });
          console.error('[AuthStore] Login failed:', errorMessage);
          throw error;
        }
      },

      /**
       * Logout current user
       */
      logout: async () => {
        set({ isLoading: true });
        
        try {
          await authService.logout();
          
          // Disconnect WebSocket
          socketService.disconnect();
          
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
          
          console.log('[AuthStore] Logout successful');
        } catch (error: any) {
          console.error('[AuthStore] Logout error:', error);
          
          // Clear state even if API call fails
          socketService.disconnect();
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      /**
       * Set user directly (for updates)
       */
      setUser: (user: User | null) => {
        set({
          user,
          isAuthenticated: !!user,
        });
      },

      /**
       * Clear error message
       */
      clearError: () => {
        set({ error: null });
      },

      /**
       * Load current user from server
       * Call this on app initialization
       */
      loadUser: async () => {
        set({ isLoading: true });
        
        try {
          const user = await authService.getCurrentUser();
          
          if (user) {
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            
            // Connect to WebSocket if user is authenticated
            socketService.connect();
            
            console.log('[AuthStore] User loaded:', user.email);
          } else {
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
              error: null,
            });
          }
        } catch (error: any) {
          console.error('[AuthStore] Failed to load user:', error);
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        // Only persist user and isAuthenticated
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
