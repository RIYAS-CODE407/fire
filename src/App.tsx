import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { checkUserExists } from './store/authSlice';

import PhoneVerification from './components/PhoneVerification';
import OTPVerification from './components/OTPVerification';
import Registration from './components/Registration';
import Home from './components/Home';

type Screen = 'phone' | 'otp' | 'registration' | 'home';

function App() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  const [currentScreen, setCurrentScreen] = useState<Screen>('phone');
  const [initializing, setInitializing] = useState(true);

  /* =========================
     AUTO LOGIN (Firebase)
  ========================= */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const result = await dispatch(
            checkUserExists(firebaseUser.uid)
          ).unwrap();

          if (result.exists && result.user) {
            setCurrentScreen('home');
          } else {
            setCurrentScreen('registration');
          }
        } catch (error) {
          console.error('User check failed:', error);
        }
      }

      setInitializing(false);
    });

    return () => unsubscribe();
  }, [dispatch]);

  /* =========================
     AUTH STATE CHANGE
  ========================= */

  useEffect(() => {
    if (isAuthenticated && user) {
      setCurrentScreen('home');
    }
  }, [isAuthenticated, user]);

  /* =========================
     LOADING SCREEN
  ========================= */

  if (initializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  /* =========================
     HANDLERS
  ========================= */

  const handleOTPSent = () => setCurrentScreen('otp');

  const handleOTPVerified = (userExists: boolean) => {
    setCurrentScreen(userExists ? 'home' : 'registration');
  };

  const handleRegistered = () => setCurrentScreen('home');

  const handleBackToPhone = () => setCurrentScreen('phone');

  /* =========================
     RENDER
  ========================= */

  return (
    <>
      {currentScreen === 'phone' && (
        <PhoneVerification onOTPSent={handleOTPSent} />
      )}

      {currentScreen === 'otp' && (
        <OTPVerification
          onVerified={handleOTPVerified}
          onBack={handleBackToPhone}
        />
      )}

      {currentScreen === 'registration' && (
        <Registration onRegistered={handleRegistered} />
      )}

      {currentScreen === 'home' && <Home />}
    </>
  );
}

export default App;
