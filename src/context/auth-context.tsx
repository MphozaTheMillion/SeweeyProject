"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { User, Student, updateStudentData } from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  updateUserData: (updatedData: Partial<User>) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("campus-user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem("campus-user");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = (userData: User) => {
    localStorage.setItem("campus-user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("campus-user");
    setUser(null);
  };

  const updateUserData = (updatedData: Partial<User>) => {
    setUser((currentUser) => {
      if (currentUser) {
        const newUser = { ...currentUser, ...updatedData };
        localStorage.setItem("campus-user", JSON.stringify(newUser));

        // Also update the main user database if it's a student
        if (newUser.type === 'student') {
            updateStudentData(newUser.id, updatedData as Partial<Student>).catch(err => {
                console.error("Failed to sync user update to main DB:", err);
                // In a real app, you might want to handle this error, e.g., by showing a toast
            });
        }
        
        return newUser;
      }
      return null;
    });
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, updateUserData, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
