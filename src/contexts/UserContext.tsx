import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { supabase, CorporateRequest, AvailableSlot } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { serviceDetails, getCoveredTimes, ServiceType, canAccommodateSession } from '../utils/bookingUtils';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  city: string;
  province: string;
  country: string;
  createdAt: string;
  isAdmin: boolean;
}

export type SignUpResult = 
  | { success: true; requiresEmailVerification: boolean }
  | { success: false; error: string };

export interface Booking {
  id: string;
  userId: string;
  serviceType: ServiceType; // Use ServiceType from bookingUtils
  date: string;
  time: string;
  price: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  createdAt: string;
  userInfo?: {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    email: string;
  };
}

interface UserContextType {
  user: User | null;
  bookings: Booking[];
  allBookings: Booking[];
  corporateRequests: CorporateRequest[];
  availableSlots: AvailableSlot[];
  isAdmin: boolean;
  isLoading: boolean;
  refreshAdminData: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (userData: Omit<User, 'id' | 'createdAt'> & { password: string }) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  addBooking: (booking: Omit<Booking, 'id' | 'userId' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>;
  updateBooking: (bookingId: string, updateData: Partial<Booking>) => Promise<{ success: boolean; error?: string }>;
  cancelBooking: (bookingId: string) => Promise<{ success: boolean; error?: string }>;
  addAvailableSlot: (slotData: Omit<AvailableSlot, 'id' | 'created_at' | 'is_available'>) => Promise<{ success: boolean; error?: string }>;
  deleteAvailableSlot: (slotId: string) => Promise<{ success: boolean; error?: string }>;
  deleteAvailableSession: (serviceType: string, date: string, startTime: string) => Promise<{ success: boolean; error?: string }>;
  fetchAvailableSlots: (serviceType?: string, date?: string) => Promise<void>;
  clearAllAvailableSlots: () => Promise<{ success: boolean; error?: string }>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [corporateRequests, setCorporateRequests] = useState<CorporateRequest[]>([]);
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Refs to prevent infinite loops and race conditions
  const isInitializedRef = useRef(false);
  const currentUserIdRef = useRef<string | null>(null);
  const loadingOperationsRef = useRef(new Set<string>());
  const authStateChangeCountRef = useRef(0);

  // Define the operation lock function
  const withOperationLock = useCallback(async (
    operationKey: string,
    operation: () => Promise<any>
  ): Promise<any> => {
    // Don't block operations, just log if duplicate
    if (loadingOperationsRef.current.has(operationKey)) {
      console.log(`Operation ${operationKey} already in progress, allowing duplicate`);
    }

    loadingOperationsRef.current.add(operationKey);
    try {
      return await operation();
    } catch (error) {
      console.error(`Operation ${operationKey} failed:`, error);
      throw error; // Re-throw to maintain error handling
    } finally {
      loadingOperationsRef.current.delete(operationKey);
    }
  }, []);

  // Debounced state setters to prevent rapid state changes
  const setUserDebounced = useCallback((newUser: User | null) => {
    const userId = newUser?.id || null;
    if (currentUserIdRef.current !== userId) {
      currentUserIdRef.current = userId;
      setUser(newUser);
    }
  }, []);

  const setLoadingDebounced = useCallback((loading: boolean) => {
    setIsLoading(prev => {
      if (prev !== loading) {
        return loading;
      }
      return prev;
    });
  }, []);

  // Memoized data loading functions to prevent unnecessary re-renders
  const loadUserProfile = useCallback(async (authUser: SupabaseUser) => {
    return withOperationLock(`loadProfile-${authUser.id}`, async () => {
      console.log('Loading user profile for:', authUser.id);
      
      try {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();

        let isAdminUser = false;
        let userProfileData = null;
        
        if (!profileError && profileData) {
          userProfileData = profileData;
          const dbAdminStatus = profileData.is_admin === true;
          const isSpecificAdminEmail = authUser.email === 'demiladesamuel225@gmail.com';
          isAdminUser = dbAdminStatus && isSpecificAdminEmail;
        }

        const newUser: User = {
          id: authUser.id,
          firstName: userProfileData?.first_name || authUser.user_metadata?.first_name || 'User',
          lastName: userProfileData?.last_name || authUser.user_metadata?.last_name || '',
          phoneNumber: userProfileData?.phone_number || authUser.user_metadata?.phone_number || '',
          email: authUser.email || '',
          city: userProfileData?.city || authUser.user_metadata?.city || '',
          province: userProfileData?.province || authUser.user_metadata?.province || '',
          country: userProfileData?.country || authUser.user_metadata?.country || '',
          createdAt: authUser.created_at || new Date().toISOString(),
          isAdmin: isAdminUser
        };
        
        setUserDebounced(newUser);
        
        // Load user's bookings
        await loadUserBookings(authUser.id);
        
        // If admin, load admin data
        if (isAdminUser) {
          await Promise.all([
            loadAllBookings(),
            loadCorporateRequests(),
            fetchAvailableSlots()
          ]);
        }
        
        setLoadingDebounced(false);
      } catch (error) {
        console.error('Error loading user profile:', error);
        setLoadingDebounced(false);
      }
    });
  }, [withOperationLock, setUserDebounced, setLoadingDebounced]);

  const loadUserBookings = useCallback(async (userId: string) => {
    return withOperationLock(`loadUserBookings-${userId}`, async () => {
      try {
        const { data: bookingsData, error } = await supabase
          .from('bookings')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && bookingsData) {
          const formattedBookings: Booking[] = bookingsData.map(booking => ({
            id: booking.id,
            userId: booking.user_id,
            serviceType: booking.service_type,
            date: booking.date,
            time: booking.time,
            price: booking.price,
            status: booking.status,
            createdAt: booking.created_at
          }));

          setBookings(formattedBookings);
        }
      } catch (error) {
        console.error('Error loading user bookings:', error);
      }
    });
  }, [withOperationLock]);

  const loadAllBookings = useCallback(async () => {
    return withOperationLock('loadAllBookings', async () => {
      try {
        const { data: bookingsData, error: bookingsError } = await supabase
          .from('bookings')
          .select('*')
          .order('created_at', { ascending: false });

        if (bookingsError || !bookingsData) {
          return;
        }

        const userIds = [...new Set(bookingsData.map(booking => booking.user_id))];
        
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, first_name, last_name, phone_number')
          .in('id', userIds);

        // Fetch emails using the secure Edge Function
        let emailsMap = new Map();
        
        try {
          const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
          const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
          
          if (supabaseUrl && anonKey) {
            const { data: { session } } = await supabase.auth.getSession();
            
            if (session?.access_token) {
              const response = await fetch(`${supabaseUrl}/functions/v1/fetch-user-emails`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({ userIds })
              });

              if (response.ok) {
                const { emails } = await response.json();
                Object.entries(emails).forEach(([userId, email]) => {
                  emailsMap.set(userId, email);
                });
              } else {
                console.error('Failed to fetch user emails:', await response.text());
              }
            }
          }
        } catch (emailFetchError) {
          console.error('Error fetching user emails:', emailFetchError);
        }
        
        const profilesMap = new Map();
        if (profilesData) {
          profilesData.forEach(profile => {
            profilesMap.set(profile.id, profile);
          });
        }

        const formattedAllBookings: Booking[] = bookingsData.map(booking => {
          const profile = profilesMap.get(booking.user_id);
          const email = emailsMap.get(booking.user_id);
          
          return {
            id: booking.id,
            userId: booking.user_id,
            serviceType: booking.service_type,
            date: booking.date,
            time: booking.time,
            price: booking.price,
            status: booking.status,
            createdAt: booking.created_at,
            userInfo: {
              firstName: profile?.first_name || 'Unknown',
              lastName: profile?.last_name || 'User',
              phoneNumber: profile?.phone_number || 'Not provided',
              email: email || 'Contact admin for email'
            }
          };
        });

        setAllBookings(formattedAllBookings);
      } catch (error) {
        console.error('Error loading all bookings:', error);
      }
    });
  }, [withOperationLock]);

  const loadCorporateRequests = useCallback(async () => {
    return withOperationLock('loadCorporateRequests', async () => {
      try {
        const { data: corporateData, error } = await supabase
          .from('corporate_requests')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && corporateData) {
          const formattedCorporateRequests: CorporateRequest[] = corporateData.map(request => ({
            id: request.id,
            company_name: request.company_name,
            full_address: request.full_address,
            industry: request.industry,
            website: request.website,
            contact_name: request.contact_name,
            contact_email: request.contact_email,
            contact_phone: request.contact_phone,
            request_details: request.request_details,
            created_at: request.created_at
          }));

          setCorporateRequests(formattedCorporateRequests);
        }
      } catch (error) {
        console.error('Error loading corporate requests:', error);
      }
    });
  }, [withOperationLock]);

  const fetchAvailableSlots = useCallback(async (serviceType?: string, date?: string): Promise<void> => {
    return withOperationLock(`fetchSlots-${serviceType || 'all'}-${date || 'all'}`, async () => {
      try {
        console.log('[DEBUG] fetchAvailableSlots called with:', { serviceType, date });
        
        let query = supabase
          .from('available_slots')
          .select('*')
          .order('date', { ascending: true })
          .order('time', { ascending: true });

        if (serviceType) {
          query = query.eq('service_type', serviceType);
        }

        if (date) {
          query = query.eq('date', date);
        }

        const { data, error } = await query;

        console.log('[DEBUG] Raw data from database:', data);
        console.log('[DEBUG] Database error:', error);

        if (!error && data) {
          let formattedSlots: AvailableSlot[] = data.map(slot => ({
            id: slot.id,
            service_type: slot.service_type,
            date: slot.date,
            time: slot.time,
            is_available: slot.is_available,
            created_at: slot.created_at
          }));

          console.log('[DEBUG] Formatted slots:', formattedSlots);

          // If serviceType and date are provided (student booking), filter to only show bookable times
          if (serviceType && date) {
            const service = serviceDetails[serviceType as ServiceType];
            const serviceDuration = service?.durationMinutes || 60;
            const bufferMinutes = service?.bufferMinutes || 0;
            
            // Create a map of all 30-minute slots for efficient lookup
            const slotsByTime = new Map();
            formattedSlots.forEach(slot => {
              slotsByTime.set(slot.time, slot);
            });
            
            // Get all possible start times for this service type
            const possibleStartTimes = generateSelectableStartTimes(serviceType as ServiceType);
            
            // Filter to only include start times where the full session can be accommodated
            const validStartTimes: AvailableSlot[] = [];
            
            possibleStartTimes.forEach(startTime => {
              // Check if this start time can accommodate a full session
              if (canAccommodateSession(startTime, serviceDuration, bufferMinutes, Array.from(slotsByTime.values()))) {
                // Create a slot object for this valid start time
                validStartTimes.push({
                  id: `${serviceType}-${date}-${startTime}`,
                  service_type: serviceType as ServiceType,
                  date: date,
                  time: startTime,
                  is_available: true,
                  created_at: new Date().toISOString()
                });
              }
            });
            
            formattedSlots = validStartTimes;
          }

          setAvailableSlots(formattedSlots);
        }
      } catch (error) {
        console.error('Error fetching available slots:', error);
      }
    });
  }, [withOperationLock]);

  const refreshAdminData = useCallback(async () => {
    if (user?.isAdmin) {
      await Promise.all([
        loadAllBookings(),
        loadCorporateRequests(),
        fetchAvailableSlots()
      ]);
    }
  }, [user?.isAdmin, loadAllBookings, loadCorporateRequests, fetchAvailableSlots]);

  // Initialize session only once
  useEffect(() => {
    if (isInitializedRef.current) return;
    
    const initializeAuth = async () => {
      console.log('Initializing authentication...');
      isInitializedRef.current = true;
      setLoadingDebounced(true);
      
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          await loadUserProfile(session.user);
        } else {
          // Clear all state when no session
          setUserDebounced(null);
          setBookings([]);
          setAllBookings([]);
          setCorporateRequests([]);
          setAvailableSlots([]);
          setLoadingDebounced(false);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        setLoadingDebounced(false);
      }
    };

    initializeAuth();
  }, [loadUserProfile, setUserDebounced, setLoadingDebounced]);

  // Auth state change listener with debouncing
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      // Increment counter to track auth state changes
      authStateChangeCountRef.current += 1;
      const currentCount = authStateChangeCountRef.current;
      
      console.log(`Auth state change #${currentCount}:`, event);
      
      // Clear any pending timeout
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      
      // Debounce auth state changes to prevent rapid firing
      timeoutId = setTimeout(async () => {
        // Only process if this is still the latest auth state change
        if (currentCount === authStateChangeCountRef.current) {
          if (event === 'SIGNED_IN' && session?.user) {
            console.log('Processing SIGNED_IN event');
            await loadUserProfile(session.user);
          } else if (event === 'SIGNED_OUT') {
            console.log('Processing SIGNED_OUT event');
            setUserDebounced(null);
            setBookings([]);
            setAllBookings([]);
            setCorporateRequests([]);
            setAvailableSlots([]);
            setLoadingDebounced(false);
          }
        }
      }, 100); // 100ms debounce
    });

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      subscription.unsubscribe();
    };
  }, [loadUserProfile, setUserDebounced, setLoadingDebounced]);

  const signIn = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    console.log('Starting sign in process for:', email);
    
    try {
      // Set a timeout for sign in
      const signInPromise = supabase.auth.signInWithPassword({
        email,
        password
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Sign in timed out. Please try again.')), 15000);
      });

      const { data, error } = await Promise.race([signInPromise, timeoutPromise]);

      if (error) {
        console.error('Supabase auth signin error:', error);
        if (error.message.includes('Invalid login credentials')) {
          return { success: false, error: 'Invalid email or password. Please check your credentials and try again.' };
        } else if (error.message.includes('Email not confirmed')) {
          return { success: false, error: 'Please check your email and click the confirmation link before signing in.' };
        } else {
          return { success: false, error: error.message };
        }
      }

      if (data.user) {
        return { success: true };
      }

      return { success: false, error: 'Sign in failed. Please try again.' };
    } catch (error) {
      console.error('Unexpected sign in error:', error);
      return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
  }, [withOperationLock]);

  const signUp = useCallback(async (userData: Omit<User, 'id' | 'createdAt'> & { password: string }): Promise<SignUpResult> => {
    console.log('Starting sign up process for:', userData.email);
    
    try {
      // Set a timeout for the entire sign up process
      const signUpPromise = supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            first_name: userData.firstName,
            last_name: userData.lastName,
            phone_number: userData.phoneNumber,
            city: userData.city,
            province: userData.province,
            country: userData.country
          }
        }
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Sign up timed out. Please try again.')), 15000);
      });

      const { data, error } = await Promise.race([signUpPromise, timeoutPromise]);

      if (error) {
        console.error('Supabase auth signup error:', error);
        return { success: false, error: error.message };
      }

      // Create profile entry with timeout
      if (data.user) {
        try {
          const profilePromise = supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              first_name: userData.firstName,
              last_name: userData.lastName,
              phone_number: userData.phoneNumber,
              city: userData.city,
              province: userData.province,
              country: userData.country,
              is_admin: false
            });

          const profileTimeoutPromise = new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('Profile creation timed out')), 10000);
          });

          await Promise.race([profilePromise, profileTimeoutPromise]);
          console.log('Profile created successfully');
        } catch (profileError) {
          console.error('Profile creation error:', profileError);
          // Don't fail the entire signup for profile creation issues
          // The auth state listener will handle profile loading
        }
      }

      if (data.user && !data.session) {
        return { success: true, requiresEmailVerification: true };
      }

      if (data.user && data.session) {
        return { success: true, requiresEmailVerification: false };
      }

      return { success: false, error: 'Account creation failed. Please try again.' };
    } catch (error) {
      console.error('Unexpected sign up error:', error);
      return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
  }, [withOperationLock]);

  const signOut = useCallback(async (): Promise<void> => {
    console.log('Starting sign out process...');
    try {
      // Set a timeout for sign out
      const signOutPromise = supabase.auth.signOut();
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Sign out timed out')), 10000);
      });

      await Promise.race([signOutPromise, timeoutPromise]);
      console.log('Sign out completed successfully');
    } catch (error) {
      console.error('Error signing out:', error);
      // Force clear state on error or timeout
      setUserDebounced(null);
      setBookings([]);
      setAllBookings([]);
      setCorporateRequests([]);
      setAvailableSlots([]);
      setLoadingDebounced(false);
    }
  }, [withOperationLock, setUserDebounced, setLoadingDebounced]);

  const updateProfile = useCallback(async (updatedData: Partial<User>): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: 'No user logged in' };
    }

    try {
      const updatePayload: any = {};
      
      if (updatedData.firstName) updatePayload.first_name = updatedData.firstName;
      if (updatedData.lastName) updatePayload.last_name = updatedData.lastName;
      if (updatedData.phoneNumber) updatePayload.phone_number = updatedData.phoneNumber;
      if (updatedData.city) updatePayload.city = updatedData.city;
      if (updatedData.province) updatePayload.province = updatedData.province;
      if (updatedData.country) updatePayload.country = updatedData.country;

      const { error } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', user.id);

      if (error) {
        return { success: false, error: error.message };
      }

      setUserDebounced({ ...user, ...updatedData });
      return { success: true };
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, error: 'Failed to update profile. Please try again.' };
    }
  }, [user, setUserDebounced]);

  const addBooking = useCallback(async (bookingData: Omit<Booking, 'id' | 'userId' | 'createdAt'>): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: 'No user logged in' };
    }

    try {
      const { data, error } = await supabase
        .from('bookings')
        .insert({
          user_id: user.id,
          service_type: bookingData.serviceType,
          date: bookingData.date,
          time: bookingData.time,
          price: bookingData.price,
          status: bookingData.status
        })
        .select()
        .single();

      if (error) {
        return { success: false, error: error.message };
      }

      if (data) {
        // Mark the covered time slots as unavailable
        const service = serviceDetails[bookingData.serviceType as ServiceType];
        const serviceDuration = service?.durationMinutes || 60;
        const bufferMinutes = service?.bufferMinutes || 0;
        const coveredTimes = getCoveredTimes(bookingData.time, serviceDuration, bufferMinutes);
        
        // Update all covered time slots to unavailable
        for (const time of coveredTimes) {
          await supabase
            .from('available_slots')
            .update({ is_available: false })
            .eq('service_type', bookingData.serviceType)
            .eq('date', bookingData.date)
            .eq('time', time);
        }

        const newBooking: Booking = {
          id: data.id,
          userId: data.user_id,
          serviceType: data.service_type,
          date: data.date,
          time: data.time,
          price: data.price,
          status: data.status,
          createdAt: data.created_at
        };

        setBookings(prev => [newBooking, ...prev]);
        
        if (user.isAdmin) {
          await loadAllBookings();
          await fetchAvailableSlots(); // Refresh admin view
        }
        
        return { success: true };
      }

      return { success: false, error: 'Failed to create booking' };
    } catch (error) {
      console.error('Error adding booking:', error);
      return { success: false, error: 'Failed to create booking. Please try again.' };
    }
  }, [user, loadAllBookings]);

  const updateBooking = useCallback(async (bookingId: string, updateData: Partial<Booking>): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: 'No user logged in' };
    }

    try {
      const updatePayload: any = {};
      
      if (updateData.date) updatePayload.date = updateData.date;
      if (updateData.time) updatePayload.time = updateData.time;
      if (updateData.status) updatePayload.status = updateData.status;

      const { error } = await supabase
        .from('bookings')
        .update(updatePayload)
        .eq('id', bookingId)
        .eq('user_id', user.id);

      if (error) {
        return { success: false, error: error.message };
      }

      setBookings(prev => prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, ...updateData }
          : booking
      ));

      return { success: true };
    } catch (error) {
      console.error('Error updating booking:', error);
      return { success: false, error: 'Failed to update booking. Please try again.' };
    }
  }, [user]);

  const cancelBooking = useCallback(async (bookingId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: 'No user logged in' };
    }

    try {
      // First, get the booking details before cancelling
      const { data: bookingData, error: fetchError } = await supabase
        .from('bookings')
        .select('service_type, date, time')
        .eq('id', bookingId)
        .eq('user_id', user.id)
        .single();

      if (fetchError || !bookingData) {
        return { success: false, error: 'Booking not found' };
      }

      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', bookingId)
        .eq('user_id', user.id);

      if (error) {
        return { success: false, error: error.message };
      }

      // Mark the covered time slots as available again
      const service = serviceDetails[bookingData.service_type as ServiceType];
      const serviceDuration = service?.durationMinutes || 60;
      const bufferMinutes = service?.bufferMinutes || 0;
      const coveredTimes = getCoveredTimes(bookingData.time, serviceDuration, bufferMinutes);
      
      // Update all covered time slots back to available
      for (const time of coveredTimes) {
        await supabase
          .from('available_slots')
          .update({ is_available: true })
          .eq('service_type', bookingData.service_type)
          .eq('date', bookingData.date)
          .eq('time', time);
      }

      setBookings(prev => prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: 'cancelled' }
          : booking
      ));

      // Refresh available slots if admin
      if (user.isAdmin) {
        await fetchAvailableSlots();
      }

      return { success: true };
    } catch (error) {
      console.error('Error cancelling booking:', error);
      return { success: false, error: 'Failed to cancel booking. Please try again.' };
    }
  }, [user]);

  const addAvailableSlot = useCallback(async (slotData: Omit<AvailableSlot, 'id' | 'created_at' | 'is_available'>): Promise<{ success: boolean; error?: string }> => {
    if (!user?.isAdmin) {
      return { success: false, error: 'Admin access required' };
    }

    try {
      const { data, error } = await supabase
        .from('available_slots')
        .insert({
          service_type: slotData.service_type,
          date: slotData.date,
          time: slotData.time,
          is_available: true
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          return { success: false, error: 'A slot for this service, date, and time already exists' };
        }
        return { success: false, error: error.message };
      }

      if (data) {
        const newSlot: AvailableSlot = {
          id: data.id,
          service_type: data.service_type,
          date: data.date,
          time: data.time,
          is_available: data.is_available,
          created_at: data.created_at
        };

        setAvailableSlots(prev => [newSlot, ...prev]);
        return { success: true };
      }

      return { success: false, error: 'Failed to create slot' };
    } catch (error) {
      console.error('Error adding available slot:', error);
      return { success: false, error: 'Failed to create slot. Please try again.' };
    }
  }, [user?.isAdmin]);

  const deleteAvailableSlot = useCallback(async (slotId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user?.isAdmin) {
      return { success: false, error: 'Admin access required' };
    }

    try {
      const { error } = await supabase
        .from('available_slots')
        .delete()
        .eq('id', slotId);

      if (error) {
        return { success: false, error: error.message };
      }

      setAvailableSlots(prev => prev.filter(slot => slot.id !== slotId));
      return { success: true };
    } catch (error) {
      console.error('Error deleting available slot:', error);
      return { success: false, error: 'Failed to delete slot. Please try again.' };
    }
  }, [user?.isAdmin]);

  const deleteAvailableSession = useCallback(async (serviceType: string, date: string, startTime: string): Promise<{ success: boolean; error?: string }> => {
    if (!user?.isAdmin) {
      return { success: false, error: 'Admin access required' };
    }

    try {
      console.log(`[DEBUG] deleteAvailableSession called with:`, { serviceType, date, startTime });
      console.log(`[DEBUG] Date type:`, typeof date, `Date length:`, date?.length);
      console.log(`[DEBUG] Date value:`, JSON.stringify(date));
      
      // Validate inputs
      if (!serviceType || !date || !startTime) {
        console.error(`[DEBUG] Missing required parameters:`, { serviceType, date, startTime });
        return { success: false, error: 'Missing required parameters for deletion' };
      }
      
      // Clean and validate date format
      let cleanDate = date;
      if (typeof date === 'string') {
        // Remove any extra characters and ensure proper format
        cleanDate = date.trim();
        
        // If date is just a year, this indicates a data corruption issue
        if (/^\d{4}$/.test(cleanDate)) {
          console.error(`[DEBUG] Date appears to be corrupted (year only): "${cleanDate}"`);
          return { success: false, error: `Date appears corrupted: "${cleanDate}". Expected format: YYYY-MM-DD` };
        }
      }
      
      // Validate date format (should be YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(cleanDate)) {
        console.error(`[DEBUG] Invalid date format: "${cleanDate}". Expected YYYY-MM-DD`);
        return { success: false, error: `Invalid date format: "${cleanDate}". Expected YYYY-MM-DD format.` };
      }
      
      // Calculate all time slots covered by this session
      const service = serviceDetails[serviceType as ServiceType];
      const serviceDuration = service?.durationMinutes || 60;
      const bufferMinutes = service?.bufferMinutes || 0;
      const coveredTimes = getCoveredTimes(startTime, serviceDuration, bufferMinutes);
      
      console.log(`[DEBUG] Deleting session: ${serviceType} on ${cleanDate} at ${startTime}`);
      console.log(`[DEBUG] Service duration: ${serviceDuration}min, buffer: ${bufferMinutes}min`);
      console.log(`[DEBUG] Covered times:`, coveredTimes);
      
      // First, let's see what slots exist for this service/date combination
      const { data: existingSlots, error: fetchError } = await supabase
        .from('available_slots')
        .select('*')
        .eq('service_type', serviceType)
        .eq('date', cleanDate);
      
      console.log(`[DEBUG] Existing slots for ${serviceType} on ${cleanDate}:`, existingSlots);
      
      if (fetchError) {
        console.error('[DEBUG] Error fetching existing slots:', fetchError);
        return { success: false, error: `Failed to fetch existing slots: ${fetchError.message}` };
      }
      
      if (!existingSlots || existingSlots.length === 0) {
        console.log('[DEBUG] No existing slots found for this service/date combination');
        return { success: false, error: 'No slots found for this service and date' };
      }
      
      // Check which of our covered times actually exist in the database
      const slotsToDelete = existingSlots.filter(slot => coveredTimes.includes(slot.time));
      console.log(`[DEBUG] Slots that will be deleted:`, slotsToDelete);
      
      if (slotsToDelete.length === 0) {
        console.log('[DEBUG] No matching slots found to delete');
        return { success: false, error: 'No matching time slots found to delete' };
      }
      
      // Delete all covered time slots in a single batch operation
      const { error, count } = await supabase
        .from('available_slots')
        .delete({ count: 'exact' })
        .eq('service_type', serviceType)
        .eq('date', cleanDate)
        .in('time', coveredTimes);

      console.log(`[DEBUG] Delete operation result - Error:`, error, `Count:`, count);

      if (error) {
        console.error('[DEBUG] Supabase delete error:', error);
        console.error('[DEBUG] Full error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        console.error('[DEBUG] Delete operation parameters:', {
          serviceType,
          date: cleanDate,
          startTime,
          coveredTimes
        });
        return { success: false, error: error.message };
      }

      if (count === 0) {
        console.log('[DEBUG] No slots were deleted (count = 0)');
        return { success: false, error: 'No slots were found to delete. They may have already been removed.' };
      }

      console.log(`[DEBUG] Successfully deleted ${count} slots for session: ${serviceType} ${cleanDate} ${startTime}`);

      // Update local state immediately to remove deleted slots
      setAvailableSlots(prev => {
        const filtered = prev.filter(slot => 
          !(slot.service_type === serviceType && 
            slot.date === cleanDate && 
            coveredTimes.includes(slot.time))
        );
        console.log(`[DEBUG] Local state updated: removed ${prev.length - filtered.length} slots`);
        return filtered;
      });

      return { success: true };
    } catch (error) {
      console.error('[DEBUG] Unexpected error deleting available session:', error);
      return { success: false, error: 'Failed to delete session. Please try again.' };
    }
  }, [user?.isAdmin]);


  const clearAllAvailableSlots = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    if (!user?.isAdmin) {
      return { success: false, error: 'Admin access required' };
    }

    try {
      console.log('clearAllAvailableSlots: Starting to clear all slots');
      
      const { error, count } = await supabase
        .from('available_slots')
        .delete({ count: 'exact' })
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all records

      if (error) {
        console.error('Error clearing all slots:', error);
        return { success: false, error: error.message };
      }

      console.log(`Successfully cleared ${count} available slots`);

      // Update local state to empty array
      setAvailableSlots([]);

      return { success: true };
    } catch (error) {
      console.error('Error clearing all available slots:', error);
      return { success: false, error: 'Failed to clear slots. Please try again.' };
    }
  }, [user?.isAdmin]);

  const value: UserContextType = {
    user,
    bookings,
    allBookings,
    corporateRequests,
    availableSlots,
    isAdmin: user?.isAdmin || false,
    isLoading,
    refreshAdminData,
    signIn,
    signUp,
    signOut,
    updateProfile,
    addBooking,
    updateBooking,
    cancelBooking,
    addAvailableSlot,
    deleteAvailableSlot,
    deleteAvailableSession,
    fetchAvailableSlots,
    clearAllAvailableSlots
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};