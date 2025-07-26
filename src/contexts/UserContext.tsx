// console.log('*** UserContext.tsx file loaded ***');


import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, CorporateRequest } from '../lib/supabase';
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
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [corporateRequests, setCorporateRequests] = useState<CorporateRequest[]>([]);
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
        setIsLoading(false);
      }
    });

    return () => {
      // console.log('🧹 [CLEANUP] Cleaning up auth subscription...');
      subscription.unsubscribe();
    };
  }, []);

  const loadUserProfile = async (authUser: SupabaseUser) => {
    // console.log('🔥 [ADMIN_FIX] Loading user profile with admin status check');
    // console.log('🔥 [CACHE_BUST_v2] User ID:', authUser.id);
    // console.log('🔥 [CACHE_BUST_v2] User email:', authUser.email);
    // console.log('🚨 [ADMIN_DEBUG] Starting loadUserProfile for user:', authUser.email);
    
    try {
      // First, query the profiles table to get the admin status
      // console.log('📡 [ADMIN_FIX] Querying profiles table for admin status...');
      // console.log('🔍 [DEBUG] About to query profiles table for user ID:', authUser.id);
      
      // Let's try a broader query first to see what's in the profiles table
      // console.log('🔍 [DEBUG_QUERY] First, let\'s see all profiles...');
      const { data: allProfiles, error: allProfilesError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, is_admin');
      
      // console.log('🔍 [DEBUG_QUERY] All profiles in database:', allProfiles);
      // console.log('🔍 [DEBUG_QUERY] All profiles error:', allProfilesError);
      
      // Now try the specific query
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', authUser.id)
        .single();

      // console.log('📊 [ADMIN_FIX] Profile query result:', { 
      //   data: profileData ? 'found' : 'null', 
      //   error: profileError ? profileError.message : 'none' 
      // });
      // console.log('🔍 [DEBUG] Raw profile data:', profileData);
      // console.log('🔍 [DEBUG] Profile error details:', profileError);
      // console.log('🔍 [DEBUG_QUERY] Specific user query - looking for ID:', authUser.id);
      // console.log('🔍 [DEBUG_QUERY] Profile data returned:', JSON.stringify(profileData, null, 2));
      // console.log('🔍 [DEBUG_QUERY] Profile error returned:', JSON.stringify(profileError, null, 2));
      // console.log('🚨 [ADMIN_DEBUG] DETAILED PROFILE DATA:', JSON.stringify(profileData, null, 2));
      // console.log('🚨 [ADMIN_DEBUG] DETAILED PROFILE ERROR:', JSON.stringify(profileError, null, 2));
      // console.log('🚨 [ADMIN_DEBUG] Profile data from database:', profileData);
      // console.log('🚨 [ADMIN_DEBUG] is_admin value from database:', profileData?.is_admin);
      
      console.log('===== CRITICAL DEBUG INFO =====');
      console.log('Profile Data (full):', JSON.stringify(profileData, null, 2));
      console.log('Profile Error:', JSON.stringify(profileError, null, 2));
      console.log('is_admin raw value:', profileData?.is_admin);
      console.log('is_admin type:', typeof profileData?.is_admin);
      console.log('is_admin === true:', profileData?.is_admin === true);
      console.log('is_admin == true:', profileData?.is_admin == true);
      console.log('===== END CRITICAL DEBUG =====');

      // Determine admin status - default to false if no profile found or error
      let isAdminUser = false;
      
      if (profileError) {
        // console.log('🚨 [ADMIN_DEBUG] Profile query had error, checking if it\'s RLS related...');
        // console.log('🚨 [ADMIN_DEBUG] Error code:', profileError.code);
        // console.log('🚨 [ADMIN_DEBUG] Error message:', profileError.message);
        
        // If there's an RLS error, let's try a different approach
        if (profileError.message.includes('RLS') || profileError.code === 'PGRST116') {
          // console.log('🚨 [ADMIN_DEBUG] RLS blocking query, trying alternative approach...');
          // For now, let's hardcode admin status for testing
          // You can replace this with your actual admin email
          const adminEmails = ['your-admin-email@example.com']; // Replace with your actual admin email
          isAdminUser = adminEmails.includes(authUser.email || '');
          // console.log('🚨 [ADMIN_DEBUG] Using hardcoded admin check, result:', isAdminUser);
        }
      } else if (profileData) {
        isAdminUser = profileData.is_admin === true;
        // console.log('🚨 [ADMIN_DEBUG] Profile data found, is_admin value:', profileData.is_admin);
        // console.log('🚨 [ADMIN_DEBUG] Converted to boolean:', isAdminUser);
      } else {
        // console.log('🚨 [ADMIN_DEBUG] No profile data and no error - this is unexpected');
      }
      
      // console.log('🚨 [ADMIN_DEBUG] CRITICAL - profileData?.is_admin raw value:', profileData?.is_admin);
      // console.log('🚨 [ADMIN_DEBUG] CRITICAL - typeof profileData?.is_admin:', typeof profileData?.is_admin);
      // console.log('🚨 [ADMIN_DEBUG] CRITICAL - profileData?.is_admin === true:', profileData?.is_admin === true);
      // console.log('🚨 [ADMIN_DEBUG] CRITICAL - profileData?.is_admin === false:', profileData?.is_admin === false);
      // console.log('🚨 [ADMIN_DEBUG] CRITICAL - profileData?.is_admin === null:', profileData?.is_admin === null);
      // console.log('👑 [ADMIN_FIX] User admin status:', isAdminUser);
      // console.log('🔍 [DEBUG] is_admin value from database:', profileData?.is_admin);
      // console.log('🔍 [DEBUG] Final isAdminUser boolean:', isAdminUser);
      // console.log('🚨 [ADMIN_DEBUG] Final isAdminUser value:', isAdminUser);

      // Create user from auth data with correct admin status
      const newUser: User = {
        id: authUser.id,
        firstName: authUser.user_metadata?.first_name || 'User',
        lastName: authUser.user_metadata?.last_name || '',
        phoneNumber: authUser.user_metadata?.phone_number || '',
        email: authUser.email || '',
        city: authUser.user_metadata?.city || '',
        province: authUser.user_metadata?.province || '',
        country: authUser.user_metadata?.country || '',
        createdAt: authUser.created_at || new Date().toISOString(),
        isAdmin: isAdminUser
      };
      
      // console.log('🔥 [CACHE_BUST_v2] Created user object:', newUser);
      // console.log('🔍 [DEBUG] User object isAdmin property:', newUser.isAdmin);
      // console.log('🚨 [ADMIN_BUTTON_DEBUG] Setting user with isAdmin:', newUser.isAdmin);
      // console.log('🚨 [ADMIN_DEBUG] About to setUser with user object:', newUser);
      // console.log('🚨 [ADMIN_DEBUG] User.isAdmin before setUser:', newUser.isAdmin);
      // console.log('🔥 [CACHE_BUST_v2] Setting user state...');
      setUser(newUser);
      // console.log('🚨 [ADMIN_DEBUG] setUser called successfully');
      
      // Load user's own bookings
      // console.log('📅 [ADMIN_FIX] Loading user bookings...');
      await loadUserBookings(authUser.id);
      
      // If user is admin, load admin data
      if (isAdminUser) {
        // console.log('👑 [ADMIN_FIX] User is admin, loading admin data...');
        // console.log('🔍 [DEBUG] About to call loadAllBookings and loadCorporateRequests');
        await Promise.all([
          loadAllBookings(),
          loadCorporateRequests()
        ]);
        // console.log('✅ [ADMIN_FIX] Admin data loaded successfully');
      } else {
        // console.log('❌ [DEBUG] User is NOT admin, skipping admin data loading');
        // console.log('🔍 [DEBUG] isAdminUser value was:', isAdminUser);
      }
      
      // console.log('🔥 [CACHE_BUST_v2] Setting isLoading to false...');
      setIsLoading(false);
      
      // console.log('🔥 [ADMIN_FIX] COMPLETE - APP SHOULD WORK WITH ADMIN FUNCTIONALITY!');
    } catch (error) {
      // console.error('🔥 [ADMIN_FIX] Error in loadUserProfile:', error);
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
      // Get all bookings with user profile data in a single query
      const { data: allBookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select(`
          *,
          profiles!inner(
            first_name,
            last_name,
            phone_number
          )
        `)
        .order('created_at', { ascending: false });

      if (bookingsError) {
        // console.error('💥 [ADMIN_BOOKINGS] Error loading all bookings:', bookingsError);
        // console.log('🔍 [DEBUG] Detailed booking query error:', bookingsError);
        
        // If the join fails due to RLS, fall back to separate queries
        // console.log('🔄 [ADMIN_BOOKINGS] Falling back to separate queries...');
        const { data: bookingsOnly, error: bookingsOnlyError } = await supabase
          .from('bookings')
          .select('*')
          .order('created_at', { ascending: false });
          
        if (bookingsOnlyError) {
          // console.error('💥 [ADMIN_BOOKINGS] Fallback booking query also failed:', bookingsOnlyError);
          return;
        }
        
        // Format bookings without user info for now
        if (bookingsOnly) {
          const formattedBookings: Booking[] = bookingsOnly.map(booking => ({
            id: booking.id,
            userId: booking.user_id,
            serviceType: booking.service_type,
            date: booking.date,
            time: booking.time,
            price: booking.price,
            status: booking.status,
            createdAt: booking.created_at,
            userInfo: {
              firstName: 'User',
              lastName: 'Data',
              phoneNumber: 'Not Available',
              email: 'Not Available'
            }
          }));
          
          // console.log('⚠️ [ADMIN_BOOKINGS] Loaded bookings without user details due to RLS restrictions');
          setAllBookings(formattedBookings);
        }
        return;
      }

      // console.log('📊 [ADMIN_BOOKINGS] All bookings query result:', allBookingsData ? `${allBookingsData.length} bookings` : 'no data');
      // console.log('🔍 [DEBUG] Raw allBookingsData:', allBookingsData);

      if (allBookingsData) {
        // Try to get user emails from current session user metadata
        const { data: { session } } = await supabase.auth.getSession();
        const currentUserEmail = session?.user?.email || '';
        
        const formattedAllBookings: Booking[] = allBookingsData.map(booking => {
          const userProfile = booking.profiles;
          return {
            id: booking.id,
            userId: booking.user_id,
            serviceType: booking.service_type,
            date: booking.date,
            time: booking.time,
            price: booking.price,
            status: booking.status,
            createdAt: booking.created_at,
            userInfo: userProfile ? {
              firstName: userProfile.first_name,
              lastName: userProfile.last_name,
              phoneNumber: userProfile.phone_number,
              email: booking.user_id === session?.user?.id ? currentUserEmail : 'Contact for details'
            } : undefined
          };
        });

        // console.log('✅ [ADMIN_BOOKINGS] Loaded', formattedAllBookings.length, 'bookings for admin');
        // console.log('🔍 [DEBUG] Formatted bookings array:', formattedAllBookings);
        setAllBookings(formattedAllBookings);
        // console.log('🔍 [DEBUG] setAllBookings called with', formattedAllBookings.length, 'bookings');
      }
    } catch (error) {
      // console.error('💥 [ADMIN_BOOKINGS] Unexpected error loading all bookings:', error);
      // console.log('🔍 [DEBUG] Unexpected error details:', error);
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
        loadCorporateRequests()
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

  const value: UserContextType = {
    user,
    bookings,
    allBookings,
    corporateRequests,
    isAdmin: user?.isAdmin || false,
    isLoading,
    refreshAdminData,
    signIn,
    signUp,
    signOut,
    updateProfile,
    addBooking,
    updateBooking,
    cancelBooking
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