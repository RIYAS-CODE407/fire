import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { UserPlus, Mail, User } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { registerUser, clearError } from '../store/authSlice';
import { RegistrationData } from '../types/user';

interface RegistrationProps {
  onRegistered: () => void;
}

export default function Registration({ onRegistered }: RegistrationProps) {
  const dispatch = useAppDispatch();
  const { loading, error, firebaseUid, phoneNumber } = useAppSelector(
    (state) => state.auth
  );

  // ✅ phone verified flag
  const phoneVerified = Boolean(firebaseUid && phoneNumber);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegistrationData>({
    mode: 'onChange',
  });

  /* =========================
     AUTO CLEAR ERROR
  ========================= */
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  /* =========================
     SUBMIT
  ========================= */
  const onSubmit = async (data: RegistrationData) => {
    console.log('REGISTER SUBMIT TRIGGERED', data);

    if (!phoneVerified) {
      alert('Please verify your phone number before registration.');
      return;
    }

    try {
      await dispatch(
        registerUser({
          firebaseUid: firebaseUid!, // safe because phoneVerified true
          phoneNumber: phoneNumber!,
          registrationData: data,
        })
      ).unwrap();

      // ✅ success
      onRegistered();
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  /* =========================
     UI
  ========================= */
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">

        {/* ICON */}
        <div className="flex justify-center mb-6">
          <div className="bg-blue-100 p-4 rounded-full">
            <UserPlus className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Complete Registration
        </h1>
        <p className="text-center text-gray-600 mb-6">
          Please provide your details to complete the registration
        </p>

        {/* PHONE VERIFY WARNING */}
        {!phoneVerified && (
          <div className="mb-5 bg-yellow-50 border border-yellow-300 p-3 rounded-lg text-sm text-yellow-700">
            ⚠️ Please verify your phone number (OTP) before registration.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {/* NAME */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                {...register('name', {
                  required: 'Name is required',
                  minLength: {
                    value: 2,
                    message: 'Minimum 2 characters required',
                  },
                })}
                className="w-full pl-10 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="John Doe"
              />
            </div>
            {errors.name && (
              <p className="text-sm text-red-600 mt-1">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Enter a valid email',
                  },
                })}
                className="w-full pl-10 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="john@example.com"
              />
            </div>
            {errors.email && (
              <p className="text-sm text-red-600 mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* BACKEND / FIREBASE ERROR */}
          {error && (
            <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading || !phoneVerified}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium
                       hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Registering...' : 'Complete Registration'}
          </button>
        </form>
      </div>
    </div>
  );
}
