import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Phone, ArrowRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { sendOTP, clearError } from '../store/authSlice';

interface PhoneFormData {
  phone: string;
}

interface PhoneVerificationProps {
  onOTPSent: () => void;
}

export default function PhoneVerification({
  onOTPSent,
}: PhoneVerificationProps) {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  // ✅ Default country (Firebase test works with +1)
  const [countryCode, setCountryCode] = useState('+1');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PhoneFormData>({
    mode: 'onChange',
  });

  const phone = watch('phone');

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
     PHONE VALIDATION
  ========================= */
  const isValidPhone = useMemo(() => {
    if (!phone) return false;

    if (countryCode === '+91') {
      return /^[6-9]\d{9}$/.test(phone); // India
    }

    if (countryCode === '+1') {
      return /^\d{10}$/.test(phone); // US
    }

    return false;
  }, [phone, countryCode]);

  /* =========================
     SUBMIT
  ========================= */
  const onSubmit = async (data: PhoneFormData) => {
    if (!isValidPhone || loading) return;

    const fullPhoneNumber = `${countryCode}${data.phone}`;
    console.log('Sending OTP to:', fullPhoneNumber);

    try {
      await dispatch(
        sendOTP({ phoneNumber: fullPhoneNumber })
      ).unwrap();

      // ✅ Move to OTP screen
      onOTPSent();
    } catch (err) {
      console.error('Send OTP failed:', err);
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
            <Phone className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Phone Verification
        </h1>
        <p className="text-center text-gray-600 mb-6">
          Enter your phone number to receive an OTP
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {/* COUNTRY + PHONE */}
          <div className="flex gap-2">
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-3"
            >
              <option value="+1">+1 (US – Test)</option>
              <option value="+91">+91 (India)</option>
            </select>

            <input
              type="tel"
              {...register('phone', {
                required: 'Phone number is required',
              })}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-3 focus:ring-2 focus:ring-blue-500"
              placeholder="Enter phone number"
              maxLength={10}
            />
          </div>

          {/* VALIDATION MESSAGE */}
          {phone && !isValidPhone && (
            <p className="text-sm text-red-600">
              {countryCode === '+91'
                ? 'Enter valid 10-digit Indian number'
                : 'Enter valid 10-digit US number'}
            </p>
          )}

          {/* FIREBASE / BACKEND ERROR */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* SEND OTP */}
          <button
            type="submit"
            disabled={loading || !isValidPhone}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium
                       hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed
                       transition flex items-center justify-center gap-2"
          >
            {loading ? (
              'Sending OTP...'
            ) : (
              <>
                Send OTP <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        {/* 🔴 REQUIRED — ONLY ONE TIME IN APP */}
        <div id="recaptcha-container"></div>

        {/* TEST INFO */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg text-sm">
          <p className="font-semibold">For Testing:</p>
          <p>📱 +1 6505553434</p>
          <p>🔐 OTP: 123456</p>
        </div>

      </div>
    </div>
  );
}
