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
  jobTitle?: string;
  estimatedPrice?: number;
  cnic?: string;
  cnicVerified: boolean;
  language: 'en' | 'ur';
  gpsLat?: number;
  gpsLng?: number;
}

interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  usersDb: Record<string, UserProfile & { passwordHash: string }>;
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (profile: Omit<UserProfile, 'id' | 'lat' | 'lng'> & { lat?: number; lng?: number; password?: string }) => { success: boolean; error?: string };
  updateLocation: (lat: number, lng: number) => void;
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
      cnicVerified: false,
      language: 'en',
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
      jobTitle: 'AC Service',
      estimatedPrice: 1500,
      cnicVerified: true,
      language: 'en',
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
      jobTitle: 'Electrician',
      estimatedPrice: 2000,
      cnicVerified: true,
      language: 'en',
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
      jobTitle: 'Plumber',
      estimatedPrice: 1200,
      cnicVerified: false,
      language: 'ur',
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
      jobTitle: profile.jobTitle,
      estimatedPrice: profile.estimatedPrice,
      cnic: profile.cnic,
      cnicVerified: false,
      language: profile.language || 'en',
      passwordHash,
      gpsLat: profile.gpsLat,
      gpsLng: profile.gpsLng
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

  updateLocation: (lat: number, lng: number) => {
    set((state) => {
      if (!state.user) return state;
      const updatedUser = { ...state.user, gpsLat: lat, gpsLng: lng };
      
      // Update usersDb as well
      const updatedDb = { ...state.usersDb };
      const emailKey = updatedUser.email.toLowerCase().trim();
      if (updatedDb[emailKey]) {
        updatedDb[emailKey] = { ...updatedDb[emailKey], gpsLat: lat, gpsLng: lng };
      }

      return {
        user: updatedUser,
        usersDb: updatedDb
      };
    });
  }
}));
