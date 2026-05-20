import { create } from 'zustand';

export type UserRole = 'customer' | 'provider';
export type LocationType = 'home' | 'shop';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  whatsapp: string;
  location: string;
  locationType: LocationType;
  lat: number;
  lng: number;
}

interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  usersDb: Record<string, UserProfile & { passwordHash: string }>;
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (profile: Omit<UserProfile, 'id' | 'lat' | 'lng'> & { lat?: number; lng?: number; password?: string }) => { success: boolean; error?: string };
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  usersDb: {
    'customer@skilllink.ai': {
      id: 'usr-customer',
      name: 'Test Customer',
      email: 'customer@skilllink.ai',
      role: 'customer',
      whatsapp: '0300-1234567',
      location: 'G-13, Islamabad',
      locationType: 'home',
      lat: 33.6844,
      lng: 73.0479,
      passwordHash: 'password123'
    },
    'provider@skilllink.ai': {
      id: 'usr-provider',
      name: 'Test Provider',
      email: 'provider@skilllink.ai',
      role: 'provider',
      whatsapp: '0300-7654321',
      location: 'F-10, Islamabad',
      locationType: 'shop',
      lat: 33.6934,
      lng: 73.0124,
      passwordHash: 'password123'
    },
    'ali@skilllink.ai': {
      id: 'usr-ali',
      name: 'Ali Khan',
      email: 'ali@skilllink.ai',
      role: 'provider',
      whatsapp: '0300-0000001',
      location: 'G-13, Islamabad',
      locationType: 'shop',
      lat: 33.6844,
      lng: 73.0479,
      passwordHash: 'password123'
    },
    'bilal@skilllink.ai': {
      id: 'usr-bilal',
      name: 'Bilal Ahmed',
      email: 'bilal@skilllink.ai',
      role: 'provider',
      whatsapp: '0300-0000002',
      location: 'F-10, Islamabad',
      locationType: 'shop',
      lat: 33.6934,
      lng: 73.0124,
      passwordHash: 'password123'
    }
  },
  
  login: (email, password) => {
    const { usersDb } = get();
    const emailKey = email.toLowerCase().trim();
    const registeredUser = usersDb[emailKey];

    if (!registeredUser) {
      return { success: false, error: 'User does not exist. Please sign up.' };
    }

    if (registeredUser.passwordHash !== password) {
      return { success: false, error: 'Incorrect email or password.' };
    }

    // Set authenticated user (without password)
    const { passwordHash, ...safeProfile } = registeredUser;
    
    set({ 
      isAuthenticated: true, 
      user: safeProfile
    });
    
    return { success: true };
  },
  
  signup: (profile) => {
    const { usersDb } = get();
    const emailKey = profile.email.toLowerCase().trim();

    if (usersDb[emailKey]) {
      return { success: false, error: 'This email address is already registered.' };
    }
    
    const id = `usr-${Math.random().toString(36).substr(2, 9)}`;
    const lat = profile.lat || 33.6844;
    const lng = profile.lng || 73.0479;
    const passwordHash = profile.password || 'password123';

    const newUser: UserProfile & { passwordHash: string } = {
      id,
      name: profile.name,
      email: emailKey,
      role: profile.role,
      whatsapp: profile.whatsapp,
      location: profile.location,
      locationType: profile.locationType,
      lat,
      lng,
      passwordHash
    };

    const newDb = {
      ...usersDb,
      [emailKey]: newUser
    };
    
    const { passwordHash: _, ...safeProfile } = newUser;

    set({ 
      isAuthenticated: true, 
      user: safeProfile,
      usersDb: newDb
    });

    return { success: true };
  },
  
  logout: () => set({ isAuthenticated: false, user: null }),
}));
