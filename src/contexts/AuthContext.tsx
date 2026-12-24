import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { api } from "@/lib/api";
import type { User, UserRole, AuthResponse } from "@/types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    organization_name?: string;
    role?: UserRole;
  }) => Promise<void>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  changePassword: (data: {
    current_password: string;
    new_password: string;
  }) => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
  hasPermission: (action: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem("exammaster_token");
    const storedUser = localStorage.getItem("exammaster_user");
    if (storedToken && storedUser) {
      api.setToken(storedToken);
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        // ignore parse errors
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response: AuthResponse = await api.login({ email, password });
    api.setToken(response.token);
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem("exammaster_user", JSON.stringify(response.user));
  }, []);

  const register = useCallback(async (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    organization_name?: string;
    role?: UserRole;
  }) => {
    const response: AuthResponse = await api.register({
      name: data.name,
      email: data.email,
      password: data.password,
      phone: data.phone,
      organization_name: data.organization_name,
      role: data.role,
    });
    api.setToken(response.token);
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem("exammaster_user", JSON.stringify(response.user));
  }, []);

  const logout = useCallback(() => {
    api.setToken(null);
    setToken(null);
    setUser(null);
    localStorage.removeItem("exammaster_user");
    window.location.href = "/login";
  }, []);

  const forgotPassword = useCallback(async (email: string) => {
    await api.forgotPassword({ email });
  }, []);

  const resetPassword = useCallback(async (token: string, password: string) => {
    await api.resetPassword({ token, password });
  }, []);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    const updatedUser: User = await api.updateProfile(data);
    setUser(updatedUser);
    localStorage.setItem("exammaster_user", JSON.stringify(updatedUser));
  }, []);

  const changePassword = useCallback(async (data: {
    current_password: string;
    new_password: string;
  }) => {
    await api.changePassword(data);
  }, []);

  const hasRole = useCallback((roles: UserRole[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  }, [user]);

  const hasPermission = useCallback((action: string) => {
    if (!user) return false;
    // Role-based permissions
    const permissions: Record<UserRole, string[]> = {
      super_admin: ["*"],
      org_admin: [
        "examinations:create",
        "examinations:read",
        "examinations:update",
        "examinations:delete",
        "questions:create",
        "questions:read",
        "questions:update",
        "questions:delete",
        "students:create",
        "students:read",
        "students:update",
        "students:delete",
        "answer-sheets:read",
        "answer-sheets:upload",
        "results:read",
        "results:approve",
        "reports:read",
        "reports:export",
        "users:read",
        "users:manage",
        "settings:read",
        "settings:update",
      ],
      head_examiner: [
        "examinations:create",
        "examinations:read",
        "examinations:update",
        "questions:create",
        "questions:read",
        "questions:update",
        "students:create",
        "students:read",
        "students:update",
        "answer-sheets:read",
        "answer-sheets:upload",
        "results:read",
        "results:approve",
        "reports:read",
        "reports:export",
        "settings:read",
      ],
      teacher: [
        "examinations:create",
        "examinations:read",
        "examinations:update",
        "questions:create",
        "questions:read",
        "questions:update",
        "students:create",
        "students:read",
        "students:update",
        "answer-sheets:read",
        "answer-sheets:upload",
        "results:read",
        "results:approve",
        "reports:read",
        "reports:export",
        "settings:read",
      ],
      examiner: [
        "examinations:read",
        "questions:read",
        "students:read",
        "answer-sheets:read",
        "answer-sheets:upload",
        "results:read",
        "reports:read",
      ],
      reviewer: [
        "examinations:read",
        "questions:read",
        "students:read",
        "answer-sheets:read",
        "results:read",
        "results:approve",
        "reports:read",
      ],
    };
    const userPermissions = permissions[user.role] || [];
    if (userPermissions.includes("*")) return true;
    return userPermissions.includes(action);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user && !!token,
        login,
        register,
        logout,
        forgotPassword,
        resetPassword,
        updateProfile,
        changePassword,
        hasRole,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}