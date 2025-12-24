import { useEffect, useState, useRef } from 'react';
import { Shield, ArrowLeft } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { verifyOTP, checkUserExists, clearError } from '../store/authSlice';

interface OTPVerificationProps {
  onVerified: (userExists: boolean) => void;
  onBack: () => void;
}

export default function OTPVerification({
  onVerified,
  onBack,
}: OTPVerificationProps) {
  const dispatch = useAppDispatch();
  const { loading, error, confirmationResult, phoneNumber } =
    useAppSelector((state) => state.auth);

  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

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
     INPUT HANDLERS
  ========================= */
  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;

    const nextOtp = [...otp];
    nextOtp[index] = value;
    setOtp(nextOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d{6}$/.test(pasted)) return;

    setOtp(pasted.split(''));
    inputRefs.current[5]?.focus();
  };

  /* =========================
     SUBMIT
  ========================= */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const otpValue = otp.join('');
    if (otpValue.length !== 6 || !confirmationResult || loading) return;

    try {
      // 1️⃣ Verify OTP with Firebase
      const verifyResult = await dispatch(
        verifyOTP({ otp: otpValue })
      ).unwrap();

      // 2️⃣ Check user in Supabase
      const checkResult = await dispatch(
        checkUserExists(verifyResult.firebaseUid)
      ).unwrap();

      // 🔑 authSlice returns { user }
      const userExists = Boolean(checkResult.user);

      // 3️⃣ Notify parent (router / stepper)
      onVerified(userExists);
    } catch (err) {
      console.error('OTP verification failed:', err);
    }
  };

  /* =========================
     UI
  ========================= */
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">

        {/* BACK */}
        <button
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        {/* ICON */}
        <div className="flex justify-center mb-6">
          <div className="bg-green-100 p-4 rounded-full">
            <Shield className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Verify OTP
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Enter the 6-digit code sent to <br />
          <span className="font-medium">{phoneNumber}</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* OTP INPUTS */}
          <div
            className="flex justify-center gap-2"
            aria-label="Enter 6-digit OTP"
          >
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className="w-12 h-14 text-center text-2xl font-bold
                           border-2 border-gray-300 rounded-lg
                           focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
              />
            ))}
          </div>

          {/* ERROR */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading || otpValueLength(otp) !== 6}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium
                       hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        {/* RESEND */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onBack}
            className="text-blue-600 text-sm font-medium hover:underline"
          >
            Resend OTP
          </button>
        </div>

      </div>
    </div>
  );
}

/* =========================
   HELPER
========================= */
function otpValueLength(otp: string[]) {
  return otp.join('').length;
}
