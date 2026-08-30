import React, { createContext, useContext, useState } from 'react';

interface UserProfile {
  id: string;
  user_id: string;
  city?: string;
  country_code?: string;
  favorite_brands?: string[];
  created_at?: string;
  updated_at?: string;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, country: string, city: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(() => {
    const saved = localStorage.getItem('mock_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('mock_profile');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const signUp = async (email: string, password: string, country: string, city: string) => {
    try {
      setLoading(true);
      const newUser = { id: Math.random().toString(), email };
      const newProfile = { id: newUser.id, user_id: newUser.id, country_code: country, city };
      
      setUser(newUser);
      setProfile(newProfile);
      localStorage.setItem('mock_user', JSON.stringify(newUser));
      localStorage.setItem('mock_profile', JSON.stringify(newProfile));
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      const signedInUser = { id: Math.random().toString(), email };
      
      setUser(signedInUser);
      localStorage.setItem('mock_user', JSON.stringify(signedInUser));
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      setUser(null);
      setProfile(null);
      localStorage.removeItem('mock_user');
      localStorage.removeItem('mock_profile');
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
