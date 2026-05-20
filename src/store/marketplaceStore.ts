import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Provider, ServiceCategory, mockProviders } from '../data/providers';
import { useAuthStore } from './authStore';

// Safe fallback memory storage if AsyncStorage is undefined or native module is null
const fallbackStorage = {
  getItem: async () => null,
  setItem: async () => {},
  removeItem: async () => {}
};

// Safe storage wrapper that guards against native module availability at runtime
const storageApi = (typeof AsyncStorage !== 'undefined' && AsyncStorage !== null) ? {
  getItem: async (name: string) => {
    try {
      return await AsyncStorage.getItem(name);
    } catch (e) {
      console.warn('AsyncStorage.getItem failed:', e);
      return null;
    }
  },
  setItem: async (name: string, value: string) => {
    try {
      await AsyncStorage.setItem(name, value);
    } catch (e) {
      console.warn('AsyncStorage.setItem failed:', e);
    }
  },
  removeItem: async (name: string) => {
    try {
      await AsyncStorage.removeItem(name);
    } catch (e) {
      console.warn('AsyncStorage.removeItem failed:', e);
    }
  }
} : fallbackStorage;

export type OrderStatus = 'pending' | 'accepted' | 'active' | 'in_progress' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  customerId: string;
  providerId: string;
  providerName: string;
  serviceCategory: ServiceCategory;
  serviceType: string;
  jobId: string;
  status: OrderStatus;
  price: number;
  negotiationId: string;
  createdAt: string;
  rating?: number; // Order specific rating
  customerLocation: { lat: number; lng: number };
  providerLocation: { lat: number; lng: number };
  customerLocationSnapshot: { lat: number; lng: number };
  providerLocationSnapshot: { lat: number; lng: number };
  distanceSnapshot: number;

  // Stable frozen snapshot fields (Issue 1 & 2 requirements)
  timestamp: string;
  providerLatitude: number;
  providerLongitude: number;
  customerLatitude: number;
  customerLongitude: number;
  calculatedDistance: number;
  orderSnapshot: {
    providerLatitude: number;
    providerLongitude: number;
    customerLatitude: number;
    customerLongitude: number;
    calculatedDistance: number;
  };
  locationSnapshot: {
    customerLatitude: number;
    customerLongitude: number;
    providerLatitude: number;
    providerLongitude: number;
  };
}

export interface ToastState {
  message: string;
  type: 'success' | 'info' | 'error';
  visible: boolean;
}

interface MarketplaceState {
  providers: Provider[];
  orders: Order[];
  earnings: number;
  toast: ToastState;
  
  createOrder: (order: Omit<Order, 'id' | 'createdAt' | 'timestamp' | 'status' | 'customerLocation' | 'providerLocation' | 'customerLocationSnapshot' | 'providerLocationSnapshot' | 'distanceSnapshot' | 'providerLatitude' | 'providerLongitude' | 'customerLatitude' | 'customerLongitude' | 'calculatedDistance' | 'orderSnapshot' | 'locationSnapshot'>) => string;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  completeJob: (orderId: string, price: number) => void;
  rateProvider: (providerId: string, orderId: string, rating: number) => void;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  hideToast: () => void;
  withdraw: (amount: number) => void;
}

// Precise Haversine distance in km
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const useMarketplaceStore = create<MarketplaceState>()(
  persist(
    (set, get) => ({
      providers: mockProviders,
      orders: [],
      earnings: 24500, // mock starting provider balance
      toast: {
        message: '',
        type: 'success',
        visible: false
      },

      createOrder: (orderData) => {
        const id = `ord-${Math.random().toString(36).substr(2, 9)}`;
        
        // Resolve provider locations
        const provider = get().providers.find(p => p.id === orderData.providerId);
        const providerLocation = provider 
          ? { lat: provider.lat, lng: provider.lng } 
          : { lat: 33.6934, lng: 73.0124 };

        // Resolve customer locations
        const user = useAuthStore.getState().user;
        const customerLocation = user 
          ? { lat: user.lat, lng: user.lng } 
          : { lat: 33.6844, lng: 73.0479 };

        // Calculate fixed distance snapshot once at creation time
        // Always use provider.distance as the final value if available, so it matches exactly
        const calculatedDistance = provider ? provider.distance : parseFloat(
          calculateDistance(
            providerLocation.lat,
            providerLocation.lng,
            customerLocation.lat,
            customerLocation.lng
          ).toFixed(2)
        );

        const timestamp = new Date().toISOString();
        const orderSnapshot = {
          providerLatitude: providerLocation.lat,
          providerLongitude: providerLocation.lng,
          customerLatitude: customerLocation.lat,
          customerLongitude: customerLocation.lng,
          calculatedDistance: calculatedDistance
        };

        const newOrder: Order = {
          ...orderData,
          id,
          jobId: id,
          status: 'pending',
          createdAt: timestamp,
          timestamp,
          customerLocation,
          providerLocation,
          customerLocationSnapshot: { ...customerLocation },
          providerLocationSnapshot: { ...providerLocation },
          distanceSnapshot: calculatedDistance,
          providerLatitude: providerLocation.lat,
          providerLongitude: providerLocation.lng,
          customerLatitude: customerLocation.lat,
          customerLongitude: customerLocation.lng,
          calculatedDistance,
          orderSnapshot,
          locationSnapshot: {
            customerLatitude: customerLocation.lat,
            customerLongitude: customerLocation.lng,
            providerLatitude: providerLocation.lat,
            providerLongitude: providerLocation.lng
          },
          // fallback safety mapping
          serviceCategory: (orderData.serviceCategory as ServiceCategory) || provider?.serviceCategory || 'ac',
          serviceType: orderData.serviceType || provider?.serviceCategory || 'ac'
        };
        
        set((state) => ({ 
          orders: [newOrder, ...state.orders] 
        }));

        // Trigger auto-simulation for mock Accept/Decline after 4 seconds
        setTimeout(() => {
          set((currentState) => {
            const order = currentState.orders.find(o => o.id === id);
            if (order && order.status === 'pending') {
              const accept = Math.random() < 0.85;
              const nextStatus: OrderStatus = accept ? 'accepted' : 'cancelled';
              
              const updatedOrders = currentState.orders.map(o => 
                o.id === id ? { ...o, status: nextStatus } : o
              );

              const providerName = order.providerName;
              const msg = accept 
                ? `🎉 ${providerName} has ACCEPTED your service request!` 
                : `❌ ${providerName} declined your request. Please try another provider.`;
              
              if (accept) {
                // Auto advance from "Provider Assigned" to "Service In Progress" (in_progress) after 4 seconds
                setTimeout(() => {
                  currentState.updateOrderStatus(id, 'in_progress');
                  
                  // Auto-advance from "Service In Progress" to "Completed" after 6 seconds
                  setTimeout(() => {
                    currentState.completeJob(id, order.price);
                  }, 6000);
                }, 4000);
              }

              return {
                orders: updatedOrders,
                toast: {
                  message: msg,
                  type: accept ? 'success' : 'error',
                  visible: true
                }
              };
            }
            return currentState;
          });
        }, 4000);

        return id;
      },

      updateOrderStatus: (orderId, status) => {
        set((state) => {
          const msg = `Job status updated: ${status.replace('_', ' ').toUpperCase()}`;
          return {
            orders: state.orders.map(o => o.id === orderId ? { ...o, status } : o),
            toast: {
              message: msg,
              type: 'info',
              visible: true
            }
          };
        });
      },

      completeJob: (orderId, price) => {
        set((state) => {
          const updatedOrders = state.orders.map(o => o.id === orderId ? { ...o, status: 'completed' as OrderStatus } : o);
          return {
            orders: updatedOrders,
            earnings: state.earnings + price,
            toast: {
              message: `₨ ${price} added to balance. Job complete!`,
              type: 'success',
              visible: true
            }
          };
        });
      },

      rateProvider: (providerId, orderId, rating) => {
        set((state) => {
          const updatedOrders = state.orders.map(o => 
            o.id === orderId ? { ...o, rating } : o
          );

          const updatedProviders = state.providers.map(p => {
            if (p.id === providerId) {
              const newRating = (p.rating + rating) / 2;
              return { ...p, rating: parseFloat(newRating.toFixed(1)) };
            }
            return p;
          });

          return {
            orders: updatedOrders,
            providers: updatedProviders,
            toast: {
              message: `⭐ Thank you! Rated provider ${rating} stars.`,
              type: 'success',
              visible: true
            }
          };
        });
      },

      showToast: (message, type = 'success') => {
        set({
          toast: {
            message,
            type,
            visible: true
          }
        });
      },

      hideToast: () => {
        set((state) => ({
          toast: {
            ...state.toast,
            visible: false
          }
        }));
      },

      withdraw: (amount) => {
        set((state) => ({
          earnings: Math.max(0, state.earnings - amount)
        }));
      }
    }),
    {
      name: 'marketplace-storage',
      storage: createJSONStorage(() => storageApi),
      partialize: (state) => ({ orders: state.orders, earnings: state.earnings }),
    }
  )
);
