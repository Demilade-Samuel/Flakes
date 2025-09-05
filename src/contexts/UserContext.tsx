import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { supabase, CorporateRequest, AvailableSlot } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { serviceDetails, ServiceType } from '../utils/bookingUtils';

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
  status: 'upcoming' | 'completed' | 'cancelled' | 'rescheduled';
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
  rescheduleBooking: (bookingId: string, oldDate: string, oldTime: string, newDate: string, newTime: string) => Promise<{ success: boolean; error?: string }>;
  addAvailableSlot: (slotData: Omit<AvailableSlot, 'id' | 'created_at' | 'is_available'>) => Promise<{ success: boolean; error?: string }>;
  deleteAvailableSession: (serviceType: string, date: string, startTime: string) => Promise<{ success: boolean; error?: string }>;
  fetchAvailableSlots: () => Promise<void>;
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

  // Email sending helper function
  const sendEmail = useCallback(async (
    emailType: 'booking_confirmation' | 'booking_cancelled' | 'booking_rescheduled' | 'welcome',
    recipientEmail: string,
    recipientName: string,
    templateParams: { [key: string]: string | number }
  ) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        console.warn('No active session found, cannot send email.');
        return { success: false, error: 'No active session' };
      }

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          emailType,
          recipientEmail,
          recipientName,
          templateParams,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to send email:', errorData);
        return { success: false, error: errorData.error || 'Failed to send email' };
      }

      console.log(`Email of type ${emailType} sent successfully to ${recipientEmail}`);
      return { success: true };
    } catch (error) {
      console.error('Error sending email:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }, []);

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
        // Enhanced error handling for profile loading
        if (!authUser || !authUser.id) {
          throw new Error('Invalid user data');
        }

        // Validate authUser structure
        if (typeof authUser !== 'object' || !authUser.email) {
          throw new Error('Invalid auth user structure');
        }

        // First, try to load profile data from database
        let profileData = null;
        try {
          const { data, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authUser.id)
            .single();

          if (!profileError && data) {
            profileData = data;
          }
        } catch (profileError) {
          console.error('Profile loading error (non-critical):', profileError);
        }

        // Create user object with proper name from profile or metadata
        const newUser: User = {
          id: authUser.id,
          firstName: profileData?.first_name || authUser.user_metadata?.first_name || authUser.email?.split('@')[0] || 'User',
          lastName: profileData?.last_name || authUser.user_metadata?.last_name || '',
          phoneNumber: profileData?.phone_number || authUser.user_metadata?.phone_number || '',
          email: authUser.email || '',
          city: profileData?.city || authUser.user_metadata?.city || '',
          province: profileData?.province || authUser.user_metadata?.province || '',
          country: profileData?.country || authUser.user_metadata?.country || '',
          createdAt: authUser.created_at || new Date().toISOString(),
          isAdmin: profileData?.is_admin === true
        };
        
        // Set user with correct name
        setUserDebounced(newUser);
        setLoadingDebounced(false);
        
        // Load user's bookings in background (don't block UI)
        setTimeout(async () => {
          try {
            await loadUserBookings(authUser.id);
          } catch (bookingError) {
            console.error('Error loading user bookings (non-critical):', bookingError);
            setBookings([]);
          }
        }, 100);
        
        // If admin, load admin data in background
        if (newUser.isAdmin) {
          setTimeout(async () => {
            try {
              await Promise.all([
                loadAllBookings(),
                loadCorporateRequests(),
                fetchAvailableSlots()
              ]);
            } catch (adminDataError) {
              console.error('Error loading admin data (non-critical):', adminDataError);
            }
          }, 200);
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
        // Don't completely fail - create a basic user object
        const fallbackUser: User = {
          id: authUser.id,
          firstName: authUser.user_metadata?.first_name || authUser.email?.split('@')[0] || 'User',
          lastName: authUser.user_metadata?.last_name || '',
          phoneNumber: authUser.user_metadata?.phone_number || '',
          email: authUser.email || '',
          city: authUser.user_metadata?.city || '',
          province: authUser.user_metadata?.province || '',
          country: authUser.user_metadata?.country || '',
          createdAt: authUser.created_at || new Date().toISOString(),
          isAdmin: false
        };
        setUserDebounced(fallbackUser);
        setLoadingDebounced(false);
      }
    });
  }, [withOperationLock, setUserDebounced, setLoadingDebounced]);

  const loadUserBookings = useCallback(async (userId: string) => {
    return withOperationLock(`loadUserBookings-${userId}`, async () => {
      try {
        console.log('=== LOADING USER BOOKINGS ===');
        console.log('User ID:', userId);
        
        if (!userId) {
          console.error('No userId provided for loading bookings');
          setBookings([]);
          return;
        }

        // Add timeout and better error handling for the database query
        const queryPromise = supabase
          .from('bookings')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('Database query timed out')), 10000);
        });

        const { data: bookingsData, error } = await Promise.race([queryPromise, timeoutPromise]);

        console.log('Bookings query result:', { data: bookingsData, error });

        if (!error && bookingsData) {
          const formattedBookings: Booking[] = bookingsData
            .filter(booking => booking && booking.id) // Filter out invalid bookings
            .map(booking => ({
              id: booking.id || '',
              userId: booking.user_id || '',
              serviceType: booking.service_type || 'individual',
              date: booking.date || '',
              time: booking.time || '',
              price: booking.price || '',
              status: booking.status || 'upcoming',
              createdAt: booking.created_at || new Date().toISOString()
            }));

          console.log('Formatted bookings:', formattedBookings);
          setBookings(formattedBookings);
        } else if (error) {
          console.error('Error loading user bookings:', error);
          
          // Check if it's a connection error
          if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            console.error('Network/Connection error detected. Please check Supabase configuration.');
            throw new Error('Unable to connect to the database. Please check your internet connection and try again.');
          }
          
          setBookings([]); // Set empty array on error
          throw error; // Re-throw to be caught by the operation lock
        }
      } catch (error) {
        console.error('Error loading user bookings:', error);
        setBookings([]); // Set empty array on error
        
        // Don't throw here to prevent infinite loops, just log the error
        if (error instanceof Error && error.message.includes('Database query timed out')) {
          console.error('Database connection appears to be slow or unavailable');
        }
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
          setAllBookings([]);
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
            id: booking.id || '',
            userId: booking.user_id || '',
            serviceType: booking.service_type || 'individual',
            date: booking.date || '',
            time: booking.time || '',
            price: booking.price || '',
            status: booking.status || 'upcoming',
            createdAt: booking.created_at || new Date().toISOString(),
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
            id: request.id || '',
            company_name: request.company_name || '',
            full_address: request.full_address || '',
            industry: request.industry || '',
            website: request.website || '',
            contact_name: request.contact_name || '',
            contact_email: request.contact_email || '',
            contact_phone: request.contact_phone || '',
            request_details: request.request_details || '',
            created_at: request.created_at || new Date().toISOString()
          }));

          setCorporateRequests(formattedCorporateRequests);
        } else {
          setCorporateRequests([]);
        }
      } catch (error) {
        console.error('Error loading corporate requests:', error);
        setCorporateRequests([]);
      }
    });
  }, [withOperationLock]);

  const fetchAvailableSlots = useCallback(async (): Promise<void> => {
    return withOperationLock('fetchSlots', async () => {
      try {
        console.log('[DEBUG] fetchAvailableSlots called');
        
        // Fetch all universal slots
        let query = supabase
          .from('available_slots')
          .select('*')
          .order('date', { ascending: true })
          .order('time', { ascending: true });

        const { data, error } = await query;

        console.log('[DEBUG] Raw data from database:', data);
        console.log('[DEBUG] Database error:', error);

        if (!error && data) {
          const formattedSlots: AvailableSlot[] = data.map(slot => ({
            id: slot.id || '',
            date: slot.date || '',
            time: slot.time || '',
            is_available: slot.is_available !== false, // Default to true if undefined
            created_at: slot.created_at || new Date().toISOString()
          }));

          console.log('[DEBUG] Formatted slots:', formattedSlots);

          // Store all raw slots - components will filter locally
          setAvailableSlots(formattedSlots);
        } else {
          setAvailableSlots([]);
        }
      } catch (error) {
        console.error('Error fetching available slots:', error);
        setAvailableSlots([]);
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

  // Listen for forced refresh events (e.g., after payment)
  useEffect(() => {
    const handleForceRefresh = async () => {
      console.log('UserContext: Force refresh triggered');
      if (user) {
        try {
          // Reload user bookings
          await loadUserBookings(user.id);
          
          // If admin, reload admin data
          if (user.isAdmin) {
            await Promise.all([
              loadAllBookings(),
              loadCorporateRequests(),
              fetchAvailableSlots()
            ]);
            console.log('UserContext: Admin data refreshed after payment');
          } else {
            // For regular users, still refresh available slots
            await fetchAvailableSlots();
          }
          
          console.log('UserContext: Force refresh completed');
        } catch (error) {
          console.error('UserContext: Error during force refresh:', error);
        }
      }
    };

    const handleForceAdminRefresh = async () => {
      console.log('UserContext: Force admin refresh triggered');
      if (user?.isAdmin) {
        try {
          await Promise.all([
            loadAllBookings(),
            loadCorporateRequests(),
            fetchAvailableSlots()
          ]);
          console.log('UserContext: Admin data refreshed');
        } catch (error) {
          console.error('UserContext: Error during admin refresh:', error);
        }
      }
    };

    window.addEventListener('forceBookingsRefresh', handleForceRefresh);
    window.addEventListener('forceAdminRefresh', handleForceAdminRefresh);

    return () => {
      window.removeEventListener('forceBookingsRefresh', handleForceRefresh);
      window.removeEventListener('forceAdminRefresh', handleForceAdminRefresh);
    };
  }, [user, loadUserBookings, loadAllBookings, loadCorporateRequests, fetchAvailableSlots]);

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
  }, []);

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
        // Send welcome email for email verification required case (non-blocking)
        if (data.user.email) {
          sendEmail(
            'welcome',
            data.user.email,
            `${userData.firstName} ${userData.lastName}`,
            {
              firstName: userData.firstName
            }
          ).catch(error => {
            console.error('Failed to send welcome email:', error);
            // Don't fail the signup process if email fails
          });
        }
        return { success: true, requiresEmailVerification: true };
      }

      if (data.user && data.session) {
        // Send welcome email for immediate login case (non-blocking)
        if (data.user.email) {
          sendEmail(
            'welcome',
            data.user.email,
            `${userData.firstName} ${userData.lastName}`,
            {
              firstName: userData.firstName
            }
          ).catch(error => {
            console.error('Failed to send welcome email:', error);
            // Don't fail the signup process if email fails
          });
        }
        return { success: true, requiresEmailVerification: false };
      }

      return { success: false, error: 'Account creation failed. Please try again.' };
    } catch (error) {
      console.error('Unexpected sign up error:', error);
      return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
  }, [sendEmail]);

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
  }, [setUserDebounced, setLoadingDebounced]);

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
      console.log('Adding booking to database:', bookingData);
      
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
        console.error('Database error creating booking:', error);
        return { success: false, error: error.message };
      }

      if (data) {
        console.log('Booking created successfully, marking slot unavailable...');
        
        // Mark the booked time slot as unavailable
        const { error: slotError } = await supabase
          .from('available_slots')
          .update({ is_available: false })
          .eq('date', bookingData.date)
          .eq('time', bookingData.time);

        if (slotError) {
          console.error('Error marking slot unavailable:', slotError);
          // Don't fail the booking creation, but log the error
        } else {
          console.log('Time slot marked unavailable successfully');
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
        
        // Always refresh available slots after booking
        await fetchAvailableSlots();
        
        if (user.isAdmin) {
          await loadAllBookings();
        }
        
        // Send confirmation email (non-blocking)
        if (user) {
          sendEmail(
            'booking_confirmation',
            user.email,
            `${user.firstName} ${user.lastName}`,
            {
              serviceType: serviceDetails[bookingData.serviceType].title,
              date: bookingData.date,
              time: bookingData.time,
              price: bookingData.price,
              firstName: user.firstName
            }
          ).catch(error => {
            console.error('Failed to send booking confirmation email:', error);
            // Don't fail the booking process if email fails
          });
        }

        return { success: true };
      }

      return { success: false, error: 'Failed to create booking' };
    } catch (error) {
      console.error('Error adding booking:', error);
      return { success: false, error: 'Failed to create booking. Please try again.' };
    }
  }, [user, loadAllBookings, fetchAvailableSlots, sendEmail]);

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
      const { data: bookingDataToCancel, error: fetchError } = await supabase
        .from('bookings')
        .select('service_type, date, time, price')
        .eq('id', bookingId)
        .eq('user_id', user.id)
        .single();

      if (fetchError || !bookingDataToCancel) {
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

      // Mark the cancelled time slot as available again
      await supabase
        .from('available_slots')
        .update({ is_available: true })
        .eq('date', bookingDataToCancel.date)
        .eq('time', bookingDataToCancel.time);

      setBookings(prev => prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: 'cancelled' }
          : booking
      ));

      // Always refresh available slots after cancellation
      await fetchAvailableSlots();

      // Send cancellation email (non-blocking)
      if (user) {
        sendEmail(
          'booking_cancelled',
          user.email,
          `${user.firstName} ${user.lastName}`,
          {
            serviceType: serviceDetails[bookingDataToCancel.service_type as ServiceType].title,
            date: bookingDataToCancel.date,
            time: bookingDataToCancel.time,
            price: bookingDataToCancel.price,
            firstName: user.firstName
          }
        ).catch(error => {
          console.error('Failed to send booking cancellation email:', error);
          // Don't fail the cancellation process if email fails
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Error cancelling booking:', error);
      return { success: false, error: 'Failed to cancel booking. Please try again.' };
    }
  }, [user, fetchAvailableSlots, sendEmail]);

  const rescheduleBooking = useCallback(async (
    bookingId: string, 
    oldDate: string, 
    oldTime: string, 
    newDate: string, 
    newTime: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user) {
      return { success: false, error: 'No user logged in' };
    }

    try {
      console.log('=== STARTING ATOMIC RESCHEDULE OPERATION ===');
      console.log('Booking ID:', bookingId);
      console.log('Old slot:', { date: oldDate, time: oldTime });
      console.log('New slot:', { date: newDate, time: newTime });

      // Step 1: Make the original slot available again
      console.log('Step 1: Making original slot available...');
      const { data: originalSlotData, error: originalSlotError } = await supabase
        .from('available_slots')
        .update({ is_available: true })
        .eq('date', oldDate)
        .eq('time', oldTime)
        .select();

      if (originalSlotError) {
        console.error('Error making original slot available:', originalSlotError);
        console.warn('Could not make original slot available - it may not exist in the database');
        // Don't fail the entire operation if original slot doesn't exist
      }
      
      if (!originalSlotData || originalSlotData.length === 0) {
        console.warn('No original slot found to make available - creating it as available');
        // Create the original slot as available if it doesn't exist
        await supabase
          .from('available_slots')
          .insert({
            date: oldDate,
            time: oldTime,
            is_available: true
          });
      }
      console.log('✅ Original slot made available');

      // Step 2: Mark the new slot as unavailable
      console.log('Step 2: Marking new slot unavailable...');
      
      // First check if the new slot exists and is available
      const { data: existingSlotData, error: checkSlotError } = await supabase
        .from('available_slots')
        .select('*')
        .eq('date', newDate)
        .eq('time', newTime)
        .single();

      if (checkSlotError || !existingSlotData) {
        console.error('New slot does not exist:', checkSlotError);
        // Rollback: make original slot unavailable again
        await supabase
          .from('available_slots')
          .update({ is_available: false })
          .eq('date', oldDate)
          .eq('time', oldTime);
        throw new Error(`The selected time slot (${newDate} at ${newTime}) is no longer available. Please choose a different time.`);
      }
      
      if (!existingSlotData.is_available) {
        console.error('New slot is not available');
        // Rollback: make original slot unavailable again
        await supabase
          .from('available_slots')
          .update({ is_available: false })
          .eq('date', oldDate)
          .eq('time', oldTime);
        throw new Error(`The selected time slot (${newDate} at ${newTime}) is no longer available. Please choose a different time.`);
      }
      
      // Now mark the slot as unavailable
      const { data: newSlotData, error: newSlotError } = await supabase
        .from('available_slots')
        .update({ is_available: false })
        .eq('date', newDate)
        .eq('time', newTime)
        .select();

      if (newSlotError) {
        console.error('Error marking new slot unavailable:', newSlotError);
        // Rollback: make original slot unavailable again
        await supabase
          .from('available_slots')
          .update({ is_available: false })
          .eq('date', oldDate)
          .eq('time', oldTime);
        throw new Error('Failed to reserve new time slot');
      }
      
      if (!newSlotData || newSlotData.length === 0) {
        console.error('Failed to mark new slot as unavailable');
        // Rollback: make original slot unavailable again
        await supabase
          .from('available_slots')
          .update({ is_available: false })
          .eq('date', oldDate)
          .eq('time', oldTime);
        throw new Error('Failed to reserve new time slot');
      }
      
      console.log('✅ New slot marked unavailable');

      // Step 3: Update the booking record with rescheduled status
      console.log('Step 3: Updating booking record...');
      
      // First verify the booking exists and belongs to the user
      const { data: existingBooking, error: fetchBookingError } = await supabase
        .from('bookings')
        .select('service_type, date, time, price')
        .eq('id', bookingId)
        .eq('user_id', user.id)
        .single();

      if (fetchBookingError || !existingBooking) {
        console.error('Booking not found or access denied:', fetchBookingError);
        // Rollback both slot changes
        await Promise.all([
          supabase
            .from('available_slots')
            .update({ is_available: false })
            .eq('date', oldDate)
            .eq('time', oldTime),
          supabase
            .from('available_slots')
            .update({ is_available: true })
            .eq('date', newDate)
            .eq('time', newTime)
        ]);
        throw new Error('Booking not found or you are not authorized to reschedule it');
      }

      console.log('Booking found, proceeding with update...');
      
      // Now update the booking
      const { data: bookingUpdateData, error: bookingError } = await supabase
        .from('bookings')
        .update({ 
          date: newDate, 
          time: newTime,
          status: 'upcoming'
        })
        .eq('id', bookingId)
        .eq('user_id', user.id)
        .select()
        .single();

      if (bookingError) {
        console.error('Error updating booking record:', bookingError.message, bookingError);
        // Rollback both slot changes
        await Promise.all([
          supabase
            .from('available_slots')
            .update({ is_available: false })
            .eq('date', oldDate)
            .eq('time', oldTime),
          supabase
            .from('available_slots')
            .update({ is_available: true })
            .eq('date', newDate)
            .eq('time', newTime)
        ]);
        throw new Error(`Failed to update booking record: ${bookingError.message}`);
      }
      
      if (!bookingUpdateData || bookingUpdateData.length === 0) {
        console.error('Booking not found or user not authorized to update it');
        // Rollback both slot changes
        await Promise.all([
          supabase
            .from('available_slots')
            .update({ is_available: false })
            .eq('date', oldDate)
            .eq('time', oldTime),
          supabase
            .from('available_slots')
            .update({ is_available: true })
            .eq('date', newDate)
            .eq('time', newTime)
        ]);
        throw new Error('Booking not found or you are not authorized to reschedule it');
      }
      console.log('✅ Booking record updated with rescheduled status');

      // Step 4: Update local state
      setBookings(prev => prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, date: newDate, time: newTime, status: 'upcoming' }
          : booking
      ));

      // Step 5: Refresh all data to ensure UI consistency
      console.log('Step 5: Refreshing all data...');
      await fetchAvailableSlots();
      
      // Reload user bookings
      await loadUserBookings(user.id);
      
      // If admin, reload admin data
      if (user.isAdmin) {
        await loadAllBookings();
      }
      
      // Send reschedule email (non-blocking)
      if (user) {
        sendEmail(
          'booking_rescheduled',
          user.email,
          `${user.firstName} ${user.lastName}`,
          {
            serviceType: serviceDetails[existingBooking.service_type as ServiceType].title,
            oldDate: existingBooking.date,
            oldTime: existingBooking.time,
            newDate: newDate,
            newTime: newTime,
            price: existingBooking.price,
            firstName: user.firstName
          }
        ).catch(error => {
          console.error('Failed to send booking reschedule email:', error);
          // Don't fail the reschedule process if email fails
        });
      }

      console.log('=== RESCHEDULE OPERATION COMPLETED SUCCESSFULLY ===');
      return { success: true };

    } catch (error) {
      console.error('=== RESCHEDULE OPERATION FAILED ===');
      console.error('Error details:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to reschedule booking. Please try again.' 
      };
    }
  }, [user, fetchAvailableSlots, loadUserBookings, loadAllBookings, sendEmail]);

  const addAvailableSlot = useCallback(async (slotData: { date: string; time: string }): Promise<{ success: boolean; error?: string }> => {
    if (!user?.isAdmin) {
      return { success: false, error: 'Admin access required' };
    }

    try {
      const { data, error } = await supabase
        .from('available_slots')
        .insert({
          date: slotData.date,
          time: slotData.time,
          is_available: true
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          return { success: false, error: 'A slot for this date and time already exists' };
        }
        return { success: false, error: error.message };
      }

      if (data) {
        const newSlot: AvailableSlot = {
          id: data.id,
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

  const deleteAvailableSession = useCallback(async (date: string, startTime: string): Promise<{ success: boolean; error?: string }> => {
    if (!user?.isAdmin) {
      return { success: false, error: 'Admin access required' };
    }

    try {
      console.log(`[DEBUG] deleteAvailableSession called with:`, { date, startTime });
      
      // Validate inputs
      if (!date || !startTime) {
        return { success: false, error: 'Missing required parameters for deletion' };
      }
      
      // Clean and validate date format
      let cleanDate = date;
      if (typeof date === 'string') {
        // Remove any extra characters and ensure proper format
        cleanDate = date.trim();
        
        // If date is just a year, this indicates a data corruption issue
        if (/^\d{4}$/.test(cleanDate)) {
          return { success: false, error: `Date appears corrupted: "${cleanDate}". Expected format: YYYY-MM-DD` };
        }
      }
      
      // Validate date format (should be YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(cleanDate)) {
        return { success: false, error: `Invalid date format: "${cleanDate}". Expected YYYY-MM-DD format.` };
      }
      
      // Delete the specific universal time slot
      console.log(`[DEBUG] Deleting universal slot: ${cleanDate} at ${startTime}`);
      
      const { error, count } = await supabase
        .from('available_slots')
        .delete({ count: 'exact' })
        .eq('date', cleanDate)
        .eq('time', startTime);

      console.log(`[DEBUG] Delete operation result - Error:`, error, `Count:`, count);

      if (error) {
        console.error('[DEBUG] Supabase delete error:', error);
        return { success: false, error: error.message };
      }

      if (count === 0) {
        return { success: false, error: 'No slots were found to delete. They may have already been removed.' };
      }

      console.log(`[DEBUG] Successfully deleted ${count} slot(s): ${cleanDate} ${startTime}`);

      // Update local state immediately to remove deleted slots
      setAvailableSlots(prev => {
        const filtered = prev.filter(slot => 
          !(slot.date === cleanDate && slot.time === startTime)
        );
        return filtered;
      });

      return { success: true };
    } catch (error) {
      console.error('Unexpected error deleting available session:', error);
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
    rescheduleBooking,
    addAvailableSlot,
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