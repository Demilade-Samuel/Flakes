// console.log('*** UserContext.tsx file loaded ***');


import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, CorporateRequest, AvailableSlot } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

// CACHE BUSTER v2.0 - FORCE RELOAD
// console.log('🔥 CACHE BUSTER v2.0 - NEW CODE LOADED 🔥');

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
  serviceType: 'individual' | 'group' | 'exam' | 'corporate';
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
  fetchAvailableSlots: (serviceType?: string, date?: string) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [corporateRequests, setCorporateRequests] = useState<CorporateRequest[]>([]);
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load user session on mount
  useEffect(() => {
    const getSession = async () => {
      // console.log('🔄 [SESSION] Getting initial session...');
      setIsLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          // console.log('✅ [SESSION] Session found, loading profile...');
          await loadUserProfile(session.user);
        } else {
          // console.log('❌ [SESSION] No session found');
          // console.log('DEBUG: setIsLoading(false) called in getSession (no session)');
          setUser(null);
          setBookings([]);
          setAllBookings([]);
          setCorporateRequests([]);
          setAvailableSlots([]);
          setIsLoading(false);
        }
      } catch (error) {
        // console.error('💥 [SESSION] Error getting session:', error);
        setIsLoading(false);
        // console.log('DEBUG: setIsLoading(false) called in getSession (error)');
      }
    };

    getSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      // console.log('🔄 [AUTH_CHANGE] Auth state changed:', event);
      
      if (event === 'SIGNED_IN' && session?.user) {
        // console.log('✅ [AUTH_CHANGE] User signed in, loading profile...');
        await loadUserProfile(session.user);
      } else if (event === 'SIGNED_OUT') {
        // console.log('🚪 [AUTH_CHANGE] User signed out, clearing state...');
        setUser(null);
        // console.log('DEBUG: setIsLoading(false) called in onAuthStateChange (signed out/no session)');
        setBookings([]);
        setAllBookings([]);
        setCorporateRequests([]);
        setAvailableSlots([]);
        setIsLoading(false);
      }
    });

    return () => {
      // console.log('🧹 [CLEANUP] Cleaning up auth subscription...');
      subscription.unsubscribe();
    };
  }, []);

  const loadUserProfile = async (authUser: SupabaseUser) => {
    console.log('🔥 [ADMIN_FIX_v3] Loading user profile with admin status check');
    console.log('🔥 [ADMIN_FIX_v3] User ID:', authUser.id);
    console.log('🔥 [ADMIN_FIX_v3] User email:', authUser.email);
    
    try {
      // Query the profiles table to get the full profile including admin status
      console.log('📡 [ADMIN_FIX_v3] Querying profiles table for user:', authUser.id);
      
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      console.log('===== CRITICAL DEBUG INFO v3 =====');
      console.log('Profile Data (full):', JSON.stringify(profileData, null, 2));
      console.log('Profile Error:', JSON.stringify(profileError, null, 2));
      console.log('is_admin raw value:', profileData?.is_admin);
      console.log('is_admin type:', typeof profileData?.is_admin);
      console.log('is_admin === true:', profileData?.is_admin === true);
      console.log('is_admin == true:', profileData?.is_admin == true);
      console.log('===== END CRITICAL DEBUG v3 =====');

      // Determine admin status - default to false if no profile found or error
      let isAdminUser = false;
      let userProfileData = null;
      
      if (profileError) {
        console.log('🚨 [ADMIN_FIX_v3] Profile query had error:', profileError.message);
        
        // If profile query fails, absolutely no admin access
        isAdminUser = false;
      } else if (profileData) {
        userProfileData = profileData;
        // EXTREMELY STRICT: Only true if database explicitly says true AND email matches
        const dbAdminStatus = profileData.is_admin === true;
        const isSpecificAdminEmail = authUser.email === 'demiladesamuel225@gmail.com';
        isAdminUser = dbAdminStatus && isSpecificAdminEmail;
        console.log('🚨 [ADMIN_FIX_v3] Profile data found, is_admin value:', profileData.is_admin);
        console.log('🚨 [ADMIN_FIX_v3] DB admin status:', dbAdminStatus, 'Email match:', isSpecificAdminEmail);
        console.log('🚨 [ADMIN_FIX_v3] Final admin status:', isAdminUser);
      } else {
        console.log('🚨 [ADMIN_FIX_v3] No profile data and no error - defaulting to false');
        // No profile data = absolutely no admin access
        isAdminUser = false;
      }
      
      console.log('🚨 [ADMIN_FIX_v3] FINAL isAdminUser value:', isAdminUser);

      // Create user object - use profile data if available, otherwise use auth metadata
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
      
      console.log('🔥 [ADMIN_FIX_v3] Created user object:', newUser);
      console.log('🔥 [ADMIN_FIX_v3] User object isAdmin property:', newUser.isAdmin);
      setUser(newUser);
      console.log('🚨 [ADMIN_FIX_v3] setUser called successfully');
      
      // Load user's own bookings
      console.log('📅 [ADMIN_FIX_v3] Loading user bookings...');
      await loadUserBookings(authUser.id);
      
      // If user is admin, load admin data
      if (isAdminUser) {
        console.log('👑 [ADMIN_FIX_v3] User is admin, loading admin data...');
        await Promise.all([
          loadAllBookings(),
          loadCorporateRequests(),
          fetchAvailableSlots()
        ]);
        console.log('✅ [ADMIN_FIX_v3] Admin data loaded successfully');
      } else {
        console.log('❌ [ADMIN_FIX_v3] User is NOT admin, skipping admin data loading');
        console.log('🔍 [ADMIN_FIX_v3] isAdminUser value was:', isAdminUser);
      }
      
      console.log('🔥 [ADMIN_FIX_v3] Setting isLoading to false...');
      setIsLoading(false);
      
      console.log('🔥 [ADMIN_FIX_v3] COMPLETE - APP SHOULD WORK WITH ADMIN FUNCTIONALITY!');
    } catch (error) {
      console.error('🔥 [ADMIN_FIX_v3] Error in loadUserProfile:', error);
      setIsLoading(false);
    }
  };

  const loadUserBookings = async (userId: string) => {
    // console.log('📅 [BOOKINGS] Loading user bookings for:', userId);
    try {
      const { data: bookingsData, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        // console.error('💥 [BOOKINGS] Error loading bookings:', error);
        return;
      }

      // console.log('📊 [BOOKINGS] Bookings query result:', bookingsData ? `${bookingsData.length} bookings` : 'no data');

      if (bookingsData) {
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

        // console.log('✅ [BOOKINGS] User bookings loaded:', formattedBookings.length, 'bookings');
        setBookings(formattedBookings);
      }
    } catch (error) {
      // console.error('💥 [BOOKINGS] Unexpected error loading bookings:', error);
    }
  };

  const loadAllBookings = async () => {
    // console.log('👑 [ADMIN_BOOKINGS] Loading all bookings for admin...');
    // console.log('🔍 [DEBUG] Starting loadAllBookings function');
    try {
      // console.log('📡 [DEBUG] About to query bookings table with profiles join');
      // First, get all bookings
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (bookingsError) {
        // console.error('💥 [ADMIN_BOOKINGS] Error loading all bookings:', bookingsError);
        return;
      }

      if (!bookingsData) {
        setAllBookings([]);
        return;
      }

      // Get unique user IDs from bookings
      const userIds = [...new Set(bookingsData.map(booking => booking.user_id))];
      
      // Fetch user profiles for all users - use admin context
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, phone_number')
        .in('id', userIds);

      // Try to get user emails from auth metadata first, then fallback to direct query
      let emailsMap = new Map();
      
      // Method 1: Try to get emails from auth.users table directly (if RLS allows)
      try {
        const { data: authUsersData, error: authError } = await supabase
          .from('auth.users')
          .select('id, email')
          .in('id', userIds);
          
        if (authUsersData && !authError) {
          authUsersData.forEach(user => {
            emailsMap.set(user.id, user.email);
          });
        }
      } catch (authQueryError) {
        console.log('Auth table query failed, trying admin API...');
      }
      
      // Method 2: If direct query failed, try admin API
      if (emailsMap.size === 0) {
        try {
          const { data: adminUsersData, error: adminError } = await supabase.auth.admin.listUsers();
          if (adminUsersData?.users && !adminError) {
            adminUsersData.users.forEach(user => {
              if (userIds.includes(user.id)) {
                emailsMap.set(user.id, user.email);
              }
            });
          }
        } catch (adminApiError) {
          console.log('Admin API also failed, will show emails as unavailable');
        }
      }
      
      // Create a map of user profiles
      const profilesMap = new Map();
      
      if (profilesData) {
        profilesData.forEach(profile => {
          profilesMap.set(profile.id, profile);
        });
      }

      // Format bookings with user information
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

      // console.log('✅ [ADMIN_BOOKINGS] Loaded', formattedAllBookings.length, 'bookings for admin');
      setAllBookings(formattedAllBookings);
    } catch (error) {
      // console.error('💥 [ADMIN_BOOKINGS] Unexpected error loading all bookings:', error);
      // If admin API fails, fall back to basic booking data
      try {
        const { data: basicBookings } = await supabase
          .from('bookings')
          .select('*')
          .order('created_at', { ascending: false });
          
        if (basicBookings) {
          const fallbackBookings: Booking[] = basicBookings.map(booking => ({
            id: booking.id,
            userId: booking.user_id,
            serviceType: booking.service_type,
            date: booking.date,
            time: booking.time,
            price: booking.price,
            status: booking.status,
            createdAt: booking.created_at,
            userInfo: {
              firstName: 'Loading...',
              lastName: 'User Info',
              phoneNumber: 'Refresh to load',
              email: 'Refresh to load'
            }
          }));
          setAllBookings(fallbackBookings);
        }
      } catch (fallbackError) {
        console.error('Failed to load even basic booking data:', fallbackError);
      }
    }
  };

  const loadCorporateRequests = async () => {
    // console.log('🏢 [CORPORATE] Loading corporate requests for admin...');
    // console.log('🔍 [DEBUG] Starting loadCorporateRequests function');
    try {
      // console.log('📡 [DEBUG] About to query corporate_requests table');
      const { data: corporateData, error } = await supabase
        .from('corporate_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        // console.error('💥 [CORPORATE] Error loading corporate requests:', error);
        // console.log('🔍 [DEBUG] Detailed corporate query error:', error);
        return;
      }

      // console.log('📊 [CORPORATE] Corporate requests query result:', corporateData ? `${corporateData.length} requests` : 'no data');
      // console.log('🔍 [DEBUG] Raw corporateData:', corporateData);

      if (corporateData) {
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

        // console.log('✅ [CORPORATE] Loaded', formattedCorporateRequests.length, 'corporate requests for admin');
        // console.log('🔍 [DEBUG] Formatted corporate requests array:', formattedCorporateRequests);
        setCorporateRequests(formattedCorporateRequests);
        // console.log('🔍 [DEBUG] setCorporateRequests called with', formattedCorporateRequests.length, 'requests');
      }
    } catch (error) {
      // console.error('💥 [CORPORATE] Unexpected error loading corporate requests:', error);
      // console.log('🔍 [DEBUG] Unexpected error details:', error);
    }
  };

  const refreshAdminData = async () => {
    // console.log('🔄 [ADMIN_REFRESH] Starting admin data refresh...');
    if (user?.isAdmin) {
      // console.log('👑 [ADMIN_REFRESH] User is admin, refreshing data...');
      await Promise.all([
        loadAllBookings(),
        loadCorporateRequests(),
        fetchAvailableSlots()
      ]);
      // console.log('✅ [ADMIN_REFRESH] Admin data refresh complete');
    } else {
      // console.log('❌ [ADMIN_REFRESH] User is not admin, skipping refresh');
    }
  };

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // console.log('🔐 [SIGNIN] Starting sign in process for:', email);
    setIsLoading(true);
    
    try {
      // console.log('📡 [SIGNIN] Calling supabase.auth.signInWithPassword...');
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      // console.log('📊 [SIGNIN] Supabase response:', { 
      //   user: data?.user ? 'found' : 'null', 
      //   session: data?.session ? 'found' : 'null',
      //   error: error ? error.message : 'none' 
      // });

      if (error) {
        // console.log('💥 [SIGNIN] Sign in error:', error.message);
        setIsLoading(false);
        
        // Provide user-friendly error messages
        if (error.message.includes('Invalid login credentials')) {
          // console.log('🚫 [SIGNIN] Invalid credentials error');
          return { success: false, error: 'Invalid email or password. Please check your credentials and try again.' };
        } else if (error.message.includes('Email not confirmed')) {
          // console.log('📧 [SIGNIN] Email not confirmed error');
          return { success: false, error: 'Please check your email and click the confirmation link before signing in.' };
        } else {
          // console.log('❌ [SIGNIN] Other auth error:', error.message);
          return { success: false, error: error.message };
        }
      }

      if (data.user) {
        // console.log('✅ [SIGNIN] Sign in successful, auth state change will handle profile loading');
        // Don't set loading to false here - let the auth state change handler manage it
        return { success: true };
      }

      // console.log('❌ [SIGNIN] Sign in failed - no user data returned');
      setIsLoading(false);
      return { success: false, error: 'Sign in failed. Please try again.' };
    } catch (error) {
      // console.error('💥 [SIGNIN] Unexpected sign in error:', error);
      setIsLoading(false);
      return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
  };

  const signUp = async (userData: Omit<User, 'id' | 'createdAt'> & { password: string }): Promise<SignUpResult> => {
    // console.log('📝 [SIGNUP] UserContext signUp called for:', userData.email);
    setIsLoading(true);
    
    try {
      // console.log('📡 [SIGNUP] Calling supabase.auth.signUp...');
      const { data, error } = await supabase.auth.signUp({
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

      // console.log('📊 [SIGNUP] Supabase signUp response:', { 
      //   user: data?.user ? 'found' : 'null',
      //   session: data?.session ? 'found' : 'null', 
      //   error: error ? error.message : 'none' 
      // });

      if (error) {
        // console.log('💥 [SIGNUP] Sign up error:', error.message);
        setIsLoading(false);
        return { success: false, error: error.message };
      }

      // Create profile entry in the profiles table
      if (data.user) {
        // console.log('👤 [SIGNUP] Creating profile entry for user:', data.user.id);
        try {
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              first_name: userData.firstName,
              last_name: userData.lastName,
              phone_number: userData.phoneNumber,
              city: userData.city,
              province: userData.province,
              country: userData.country,
              is_admin: false // Default to false, can be manually updated later
            });

          if (profileError) {
            // console.error('💥 [SIGNUP] Profile creation error:', profileError.message);
            // Don't fail the entire signup if profile creation fails
            // The user can still use the app, just without full profile features
          } else {
            // console.log('✅ [SIGNUP] Profile entry created successfully');
          }
        } catch (profileCreateError) {
          // console.error('💥 [SIGNUP] Unexpected profile creation error:', profileCreateError);
          // Continue with signup even if profile creation fails
        }
      }

      // If there's a user but no session, Supabase requires email verification
      if (data.user && !data.session) {
        // console.log('📧 [SIGNUP] User created but email confirmation required');
        setIsLoading(false);
        return { success: true, requiresEmailVerification: true };
      }

      if (data.user && data.session) {
        // console.log('✅ [SIGNUP] User immediately signed in, auth state change will handle profile loading');
        // Don't set loading to false here - let the auth state change handler manage it
        return { success: true, requiresEmailVerification: false };
      }

      // Unexpected scenario
      // console.log('❌ [SIGNUP] Unexpected sign up response - no user data');
      setIsLoading(false);
      return { success: false, error: 'Account creation failed. Please try again.' };
    } catch (error) {
      // console.error('💥 [SIGNUP] Unexpected sign up error:', error);
      setIsLoading(false);
      return { success: false, error: 'An unexpected error occurred. Please try again.' };
    }
  };

  const signOut = async (): Promise<void> => {
    setIsLoading(true);
    // console.log('🚪 [SIGNOUT] Starting sign out process...');
    try {
      // console.log('📡 [SIGNOUT] Calling supabase.auth.signOut...');
      await supabase.auth.signOut();
      // console.log('✅ [SIGNOUT] Sign out successful');
      // Don't set loading to false here - let the auth state change handler manage it
    } catch (error) {
      // console.error('💥 [SIGNOUT] Error signing out:', error);
      setIsLoading(false);
    }
  };

  const updateProfile = async (updatedData: Partial<User>): Promise<{ success: boolean; error?: string }> => {
    // console.log('👤 [UPDATE_PROFILE] Starting profile update...');
    if (!user) {
      // console.log('❌ [UPDATE_PROFILE] No user logged in');
      return { success: false, error: 'No user logged in' };
    }

    try {
      // console.log('🔧 [UPDATE_PROFILE] Building update payload...');
      const updatePayload: any = {};
      
      if (updatedData.firstName) updatePayload.first_name = updatedData.firstName;
      if (updatedData.lastName) updatePayload.last_name = updatedData.lastName;
      if (updatedData.phoneNumber) updatePayload.phone_number = updatedData.phoneNumber;
      if (updatedData.city) updatePayload.city = updatedData.city;
      if (updatedData.province) updatePayload.province = updatedData.province;
      if (updatedData.country) updatePayload.country = updatedData.country;

      // console.log('📡 [UPDATE_PROFILE] Updating profile in database...');
      const { error } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', user.id);

      // console.log('📊 [UPDATE_PROFILE] Update result:', error ? `Error: ${error.message}` : 'Success');

      if (error) {
        // console.log('💥 [UPDATE_PROFILE] Database error:', error.message);
        return { success: false, error: error.message };
      }

      // Update local user state
      // console.log('✅ [UPDATE_PROFILE] Updating local user state...');
      setUser({ ...user, ...updatedData });
      return { success: true };
    } catch (error) {
      // console.error('💥 [UPDATE_PROFILE] Unexpected error:', error);
      return { success: false, error: 'Failed to update profile. Please try again.' };
    }
  };

  const addBooking = async (bookingData: Omit<Booking, 'id' | 'userId' | 'createdAt'>): Promise<{ success: boolean; error?: string }> => {
    // console.log('📅 [ADD_BOOKING] Starting booking creation...');
    if (!user) {
      // console.log('❌ [ADD_BOOKING] No user logged in');
      return { success: false, error: 'No user logged in' };
    }

    try {
      // console.log('📡 [ADD_BOOKING] Inserting booking into database...');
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

      // console.log('📊 [ADD_BOOKING] Insert result:', { data: data ? 'found' : 'null', error: error ? error.message : 'none' });

      if (error) {
        // console.log('💥 [ADD_BOOKING] Database error:', error.message);
        return { success: false, error: error.message };
      }

      if (data) {
        // console.log('🔧 [ADD_BOOKING] Building booking object...');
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

        // console.log('✅ [ADD_BOOKING] Adding booking to local state...');
        setBookings(prev => [newBooking, ...prev]);
        
        // If user is admin, refresh admin data to show the new booking
        if (user.isAdmin) {
          // console.log('👑 [ADD_BOOKING] User is admin, refreshing admin bookings...');
          await loadAllBookings();
        }
        
        return { success: true };
      }

      // console.log('❌ [ADD_BOOKING] No data returned from insert');
      return { success: false, error: 'Failed to create booking' };
    } catch (error) {
      // console.error('💥 [ADD_BOOKING] Unexpected error:', error);
      return { success: false, error: 'Failed to create booking. Please try again.' };
    }
  };

  const updateBooking = async (bookingId: string, updateData: Partial<Booking>): Promise<{ success: boolean; error?: string }> => {
    // console.log('📅 [UPDATE_BOOKING] Starting booking update for:', bookingId);
    if (!user) {
      // console.log('❌ [UPDATE_BOOKING] No user logged in');
      return { success: false, error: 'No user logged in' };
    }

    try {
      // console.log('🔧 [UPDATE_BOOKING] Building update payload...');
      const updatePayload: any = {};
      
      if (updateData.date) updatePayload.date = updateData.date;
      if (updateData.time) updatePayload.time = updateData.time;
      if (updateData.status) updatePayload.status = updateData.status;

      // console.log('📡 [UPDATE_BOOKING] Updating booking in database...');
      const { error } = await supabase
        .from('bookings')
        .update(updatePayload)
        .eq('id', bookingId)
        .eq('user_id', user.id);

      // console.log('📊 [UPDATE_BOOKING] Update result:', error ? `Error: ${error.message}` : 'Success');

      if (error) {
        // console.log('💥 [UPDATE_BOOKING] Database error:', error.message);
        return { success: false, error: error.message };
      }

      // Update local bookings state
      // console.log('✅ [UPDATE_BOOKING] Updating local bookings state...');
      setBookings(prev => prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, ...updateData }
          : booking
      ));

      return { success: true };
    } catch (error) {
      // console.error('💥 [UPDATE_BOOKING] Unexpected error:', error);
      return { success: false, error: 'Failed to update booking. Please try again.' };
    }
  };

  const cancelBooking = async (bookingId: string): Promise<{ success: boolean; error?: string }> => {
    // console.log('❌ [CANCEL_BOOKING] Starting booking cancellation for:', bookingId);
    if (!user) {
      // console.log('❌ [CANCEL_BOOKING] No user logged in');
      return { success: false, error: 'No user logged in' };
    }

    try {
      // console.log('📡 [CANCEL_BOOKING] Updating booking status to cancelled...');
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', bookingId)
        .eq('user_id', user.id);

      // console.log('📊 [CANCEL_BOOKING] Update result:', error ? `Error: ${error.message}` : 'Success');

      if (error) {
        // console.log('💥 [CANCEL_BOOKING] Database error:', error.message);
        return { success: false, error: error.message };
      }

      // Update local bookings state
      // console.log('✅ [CANCEL_BOOKING] Updating local bookings state...');
      setBookings(prev => prev.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: 'cancelled' }
          : booking
      ));

      return { success: true };
    } catch (error) {
      // console.error('💥 [CANCEL_BOOKING] Unexpected error:', error);
      return { success: false, error: 'Failed to cancel booking. Please try again.' };
    }
  };

  const addAvailableSlot = async (slotData: Omit<AvailableSlot, 'id' | 'created_at' | 'is_available'>): Promise<{ success: boolean; error?: string }> => {
    // console.log('📅 [ADD_SLOT] Starting slot creation...');
    if (!user?.isAdmin) {
      // console.log('❌ [ADD_SLOT] User is not admin');
      return { success: false, error: 'Admin access required' };
    }

    try {
      // console.log('📡 [ADD_SLOT] Inserting slot into database...');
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

      // console.log('📊 [ADD_SLOT] Insert result:', { data: data ? 'found' : 'null', error: error ? error.message : 'none' });

      if (error) {
        // console.log('💥 [ADD_SLOT] Database error:', error.message);
        if (error.code === '23505') { // Unique constraint violation
          return { success: false, error: 'A slot for this service, date, and time already exists' };
        }
        return { success: false, error: error.message };
      }

      if (data) {
        // console.log('✅ [ADD_SLOT] Slot created successfully');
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

      // console.log('❌ [ADD_SLOT] No data returned from insert');
      return { success: false, error: 'Failed to create slot' };
    } catch (error) {
      // console.error('💥 [ADD_SLOT] Unexpected error:', error);
      return { success: false, error: 'Failed to create slot. Please try again.' };
    }
  };

  const deleteAvailableSlot = async (slotId: string): Promise<{ success: boolean; error?: string }> => {
    // console.log('🗑️ [DELETE_SLOT] Starting slot deletion for:', slotId);
    if (!user?.isAdmin) {
      // console.log('❌ [DELETE_SLOT] User is not admin');
      return { success: false, error: 'Admin access required' };
    }

    try {
      // console.log('📡 [DELETE_SLOT] Deleting slot from database...');
      const { error } = await supabase
        .from('available_slots')
        .delete()
        .eq('id', slotId);

      // console.log('📊 [DELETE_SLOT] Delete result:', error ? `Error: ${error.message}` : 'Success');

      if (error) {
        // console.log('💥 [DELETE_SLOT] Database error:', error.message);
        return { success: false, error: error.message };
      }

      // Update local state
      // console.log('✅ [DELETE_SLOT] Updating local state...');
      setAvailableSlots(prev => prev.filter(slot => slot.id !== slotId));
      return { success: true };
    } catch (error) {
      // console.error('💥 [DELETE_SLOT] Unexpected error:', error);
      return { success: false, error: 'Failed to delete slot. Please try again.' };
    }
  };

  const fetchAvailableSlots = async (serviceType?: string, date?: string): Promise<void> => {
    // console.log('📅 [FETCH_SLOTS] Fetching available slots...');
    try {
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

      // console.log('📡 [FETCH_SLOTS] Executing query...');
      const { data, error } = await query;

      if (error) {
        // console.error('💥 [FETCH_SLOTS] Error fetching slots:', error);
        return;
      }

      // console.log('📊 [FETCH_SLOTS] Query result:', data ? `${data.length} slots` : 'no data');

      if (data) {
        const formattedSlots: AvailableSlot[] = data.map(slot => ({
          id: slot.id,
          service_type: slot.service_type,
          date: slot.date,
          time: slot.time,
          is_available: slot.is_available,
          created_at: slot.created_at
        }));

        // console.log('✅ [FETCH_SLOTS] Loaded', formattedSlots.length, 'available slots');
        setAvailableSlots(formattedSlots);
      }
    } catch (error) {
      // console.error('💥 [FETCH_SLOTS] Unexpected error:', error);
    }
  };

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
    fetchAvailableSlots
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};