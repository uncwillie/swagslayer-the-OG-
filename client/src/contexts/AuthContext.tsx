import React, { createContext, useContext, useState } from 'react';

export type FavoriteBrands = {
  shoes: string;
  clothes: string;
  accessories: string;
};

export interface UserProfile {
  id: string;
  user_id: string;
  email?: string;
  city?: string;
  country_code?: string;
  favorite_shoe_brand?: string;
  favorite_clothing_brand?: string;
  favorite_accessory_brand?: string;
  favorite_brands?: string[];
  created_at?: string;
  updated_at?: string;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
    country: string,
    city: string,
    username?: string,
    brands?: FavoriteBrands
  ) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const PROFILES_KEY = 'swag_profiles_by_email';

function loadProfileRegistry(): Record<string, UserProfile> {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveProfileRegistry(email: string, profile: UserProfile) {
  const registry = loadProfileRegistry();
  registry[email.toLowerCase()] = profile;
  localStorage.setItem(PROFILES_KEY, JSON.stringify(registry));
}

export function brandsFromProfile(profile: UserProfile | null): FavoriteBrands {
  return {
    shoes: profile?.favorite_shoe_brand || '',
    clothes: profile?.favorite_clothing_brand || '',
    accessories: profile?.favorite_accessory_brand || '',
  };
}

export function brandListFromProfile(profile: UserProfile | null): string[] {
  const brands = brandsFromProfile(profile);
  return [brands.shoes, brands.clothes, brands.accessories].filter(Boolean);
}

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

  const persistProfile = (email: string, next: UserProfile) => {
    setProfile(next);
    localStorage.setItem('mock_profile', JSON.stringify(next));
    saveProfileRegistry(email, next);
  };

  const signUp = async (
    email: string,
    _password: string,
    country: string,
    city: string,
    username?: string,
    brands?: FavoriteBrands
  ) => {
    try {
      setLoading(true);
      const displayName = username?.trim() || email.split('@')[0] || 'Alex';
      const newUser = { id: Math.random().toString(), email, username: displayName };
      const newProfile: UserProfile = {
        id: newUser.id,
        user_id: newUser.id,
        email,
        country_code: country,
        city: city.trim(),
        favorite_shoe_brand: brands?.shoes?.trim() || '',
        favorite_clothing_brand: brands?.clothes?.trim() || '',
        favorite_accessory_brand: brands?.accessories?.trim() || '',
        favorite_brands: [brands?.shoes, brands?.clothes, brands?.accessories].filter(Boolean) as string[],
      };

      setUser(newUser);
      localStorage.setItem('mock_user', JSON.stringify(newUser));
      persistProfile(email, newProfile);
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, _password: string) => {
    try {
      setLoading(true);
      const registry = loadProfileRegistry();
      const savedProfile = registry[email.toLowerCase()] || (() => {
        try { return JSON.parse(localStorage.getItem('mock_profile') || 'null'); } catch { return null; }
      })();
      const existingUser = (() => {
        try { return JSON.parse(localStorage.getItem('mock_user') || 'null'); } catch { return null; }
      })();

      const signedInUser = {
        id: savedProfile?.user_id || existingUser?.id || Math.random().toString(),
        email,
        username: existingUser?.username || email.split('@')[0] || 'Alex',
      };

      setUser(signedInUser);
      localStorage.setItem('mock_user', JSON.stringify(signedInUser));

      if (savedProfile) {
        persistProfile(email, { ...savedProfile, email, user_id: signedInUser.id });
      }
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

  const updateProfile = async (patch: Partial<UserProfile>) => {
    const email = user?.email || profile?.email;
    if (!email || !profile) return;
    const next: UserProfile = {
      ...profile,
      ...patch,
      favorite_brands: [
        patch.favorite_shoe_brand ?? profile.favorite_shoe_brand,
        patch.favorite_clothing_brand ?? profile.favorite_clothing_brand,
        patch.favorite_accessory_brand ?? profile.favorite_accessory_brand,
      ].filter(Boolean) as string[],
      updated_at: new Date().toISOString(),
    };
    persistProfile(email, next);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut, updateProfile }}>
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
