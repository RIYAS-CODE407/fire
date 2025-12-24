import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { supabase } from '../lib/supabase';
import { User, RegistrationData } from '../types/user';

/* =======================
   TYPES
======================= */

interface AuthState {
  user: User | null;
  firebaseUid: string | null;
  phoneNumber: string | null;
  confirmationResult: ConfirmationResult | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}


interface RegisterPayload {
  firebaseUid: string;
  phoneNumber: string;
  registrationData: {
    name: string;
    email: string;
  };
}

/* =======================
   INITIAL STATE
======================= */

const initialState: AuthState = {
  user: null,
  firebaseUid: null,
  phoneNumber: null,
  confirmationResult: null,
  loading: false,
  error: null,
  isAuthenticated: false,
};

/* =======================
   reCAPTCHA (SAFE SINGLETON)
======================= */

const getRecaptcha = (containerId: string) => {
  if ((window as any).recaptchaVerifier) {
    return (window as any).recaptchaVerifier;
  }

  const verifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
  });

  (window as any).recaptchaVerifier = verifier;
  return verifier;
};

/* =======================
   SEND OTP
======================= */

export const sendOTP = createAsyncThunk(
  'auth/sendOTP',
  async ({ phoneNumber }: { phoneNumber: string }, { rejectWithValue }) => {
    try {
      // 🔴 Clear previous verifier (resend safe)
      if ((window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier.clear();
        delete (window as any).recaptchaVerifier;
      }

      const verifier = getRecaptcha('recaptcha-container');

      const confirmationResult = await signInWithPhoneNumber(
        auth,
        phoneNumber,
        verifier
      );

      return { confirmationResult, phoneNumber };
    } catch (err: any) {
      return rejectWithValue(
        err?.code === 'auth/billing-not-enabled'
          ? 'Firebase billing not enabled. Use test phone number.'
          : err.message || 'Failed to send OTP'
      );
    }
  }
);

/* =======================
   VERIFY OTP
======================= */

export const verifyOTP = createAsyncThunk(
  'auth/verifyOTP',
  async ({ otp }: { otp: string }, { getState, rejectWithValue }) => {
    try {
      const { auth: state } = getState() as { auth: AuthState };

      if (!state.confirmationResult) {
        return rejectWithValue('OTP session expired');
      }

      const result = await state.confirmationResult.confirm(otp);

      return {
        firebaseUid: result.user.uid,
        phoneNumber: result.user.phoneNumber,
      };
    } catch (err: any) {
      return rejectWithValue(err.message || 'Invalid OTP');
    }
  }
);

/* =======================
   CHECK USER EXISTS
======================= */

export const checkUserExists = createAsyncThunk(
  'auth/checkUserExists',
  async (firebaseUid: string, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('firebase_uid', firebaseUid)
        .maybeSingle();

      if (error) return rejectWithValue(error.message);

      return { user: data };
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

/* =======================
   REGISTER USER
======================= */


export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (
    { firebaseUid, phoneNumber, registrationData }: RegisterPayload,
    { rejectWithValue }
  ) => {
    try {
      // 🔥 Firestore users collection
      const userRef = doc(db, 'users', firebaseUid);

      await setDoc(userRef, {
        uid: firebaseUid,
        name: registrationData.name,
        email: registrationData.email,
        phoneNumber,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return { success: true };
    } catch (error: any) {
      console.error(error);
      return rejectWithValue(error.message || 'Registration failed');
    }
  }
);
/* =======================
   SIGN OUT
======================= */

export const signOut = createAsyncThunk('auth/signOut', async () => {
  await firebaseSignOut(auth);
  return null;
});

/* =======================
   SLICE
======================= */

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetAuth: () => initialState,
  },
  extraReducers: (builder) => {
    builder

      /* SEND OTP */
      .addCase(sendOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.confirmationResult = action.payload.confirmationResult;
        state.phoneNumber = action.payload.phoneNumber;
      })
      .addCase(sendOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* VERIFY OTP */
      .addCase(verifyOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.firebaseUid = action.payload.firebaseUid;
        state.phoneNumber = action.payload.phoneNumber;
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* CHECK USER */
      .addCase(checkUserExists.fulfilled, (state, action) => {
        if (action.payload.user) {
          state.user = action.payload.user;
          state.isAuthenticated = true;
        }
      })

      /* REGISTER */
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      /* SIGN OUT */
      .addCase(signOut.fulfilled, () => initialState);
  },
});

export const { clearError, resetAuth } = authSlice.actions;
export default authSlice.reducer;
