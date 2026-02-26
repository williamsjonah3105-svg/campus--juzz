import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

interface AuthUser {
  email: string;
  name: string;
  role: 'admin' | 'user';
}

interface UseAuthReturn {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => boolean;
}

// Valid admin credentials
const VALID_ADMIN = {
  email: 'admin@campusjuzz.com',
  password: 'admin123',
  name: 'Admin User',
  role: 'admin' as const,
};

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkExistingAuth = () => {
      try {
        const savedUser = localStorage.getItem('cj_admin_user');
        const sessionExpiry = localStorage.getItem('cj_admin_session_expiry');
        
        if (savedUser && sessionExpiry) {
          const expiryTime = parseInt(sessionExpiry, 10);
          if (Date.now() < expiryTime) {
            setUser(JSON.parse(savedUser));
          } else {
            // Session expired, clear it
            localStorage.removeItem('cj_admin_user');
            localStorage.removeItem('cj_admin_session_expiry');
          }
        }
      } catch (error) {
        console.error('Auth check error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkExistingAuth();
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Check credentials
    if (email.toLowerCase().trim() === VALID_ADMIN.email && password === VALID_ADMIN.password) {
      const userData: AuthUser = {
        email: VALID_ADMIN.email,
        name: VALID_ADMIN.name,
        role: VALID_ADMIN.role,
      };
      
      // Save to localStorage with 24-hour expiry
      const expiryTime = Date.now() + (24 * 60 * 60 * 1000);
      localStorage.setItem('cj_admin_user', JSON.stringify(userData));
      localStorage.setItem('cj_admin_session_expiry', expiryTime.toString());
      
      setUser(userData);
      setIsLoading(false);
      toast.success(`Welcome back, ${userData.name}!`);
      return true;
    }
    
    setIsLoading(false);
    toast.error('Invalid email or password');
    return false;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('cj_admin_user');
    localStorage.removeItem('cj_admin_session_expiry');
    setUser(null);
    toast.success('Logged out successfully');
  }, []);

  const checkAuth = useCallback((): boolean => {
    const sessionExpiry = localStorage.getItem('cj_admin_session_expiry');
    if (sessionExpiry) {
      const expiryTime = parseInt(sessionExpiry, 10);
      if (Date.now() < expiryTime) {
        return true;
      } else {
        // Session expired
        logout();
        return false;
      }
    }
    return false;
  }, [logout]);

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    checkAuth,
  };
};

export default useAuth;
