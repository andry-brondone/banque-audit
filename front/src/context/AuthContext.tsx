import {
  createContext,
  useContext,
  useState,
  useEffect,
 type ReactNode,
} from 'react';
import API from '../services/api';

export type Role = 'admin' | 'user';

export interface AuthUser {
  id:          number;
  username:    string;
  nomComplet:  string;
  role:        Role;
}

interface AuthContextType {
  currentUser:  AuthUser | null;
  isLoading:    boolean;         // true while /auth/me is resolving on first load
  isAdmin:      boolean;
  login:        (username: string, password: string) => Promise<void>;
  logout:       () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isLoading,   setIsLoading]   = useState(true); // start true: hydrating from cookie

  /**
   * On mount, ask the server if a valid session cookie exists.
   * This is the only source of truth — no localStorage/sessionStorage.
   */
  useEffect(() => {
    API.get<{ data: AuthUser }>('/auth/me')
      .then((res) => setCurrentUser(res.data.data))
      .catch(() => setCurrentUser(null))   // 401 → not logged in
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (username: string, password: string) => {
    const res = await API.post<{ data: AuthUser }>('/auth/login', { username, password });
    // Server sets the httpOnly cookie; we just store the user object in state.
    setCurrentUser(res.data.data);
  };

  const logout = async () => {
    await API.post('/auth/logout').catch(() => {}); // best-effort
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isLoading,
        isAdmin: currentUser?.role === 'admin',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}