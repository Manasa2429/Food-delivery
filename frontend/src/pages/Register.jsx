import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  Mail,
  Lock,
  User,
  Phone,
  Store,
  Bike,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

const Register = () => {
  const location = useLocation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: location.state?.role || 'ROLE_CUSTOMER'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Form reveal state: triggered strictly after voice completes at 9.25s
  const [showForm, setShowForm] = useState(false);
  const [isPausedAtEnd, setIsPausedAtEnd] = useState(false);

  const videoRef = useRef(null);
  const { register, login } = useAuth();
  const navigate = useNavigate();

  // In signup.mp4, character speaks until ~9.25s, then gestures right
  const SPEECH_END_TIME = 9.25;

  // Fallback safety: ensure form appears even if video is blocked, slow, or paused
  useEffect(() => {
    const safetyTimer = setTimeout(() => {
      setShowForm(true);
    }, 9500);
    return () => clearTimeout(safetyTimer);
  }, []);

  useEffect(() => {
    if (location.state?.role) {
      setFormData((prev) => ({ ...prev, role: location.state.role }));
    }
  }, [location.state?.role]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (selectedRole) => {
    setFormData({ ...formData, role: selectedRole });
  };

  // Autoplay with sound by default
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.volume = 1.0;

    const playWithSound = async () => {
      try {
        await video.play();
      } catch (err) {
        // If unmuted playback is restricted on hard reload, start playing visually,
        // and unlock unmuted sound on the first cursor interaction (move/click/touch)
        video.muted = true;
        await video.play().catch(() => {});

        const unlockAudio = () => {
          if (videoRef.current) {
            videoRef.current.muted = false;
            videoRef.current.volume = 1.0;
            if (videoRef.current.currentTime < 1.5) {
              videoRef.current.currentTime = 0;
            }
            videoRef.current.play().catch(() => {});
          }
          window.removeEventListener('pointerdown', unlockAudio);
          window.removeEventListener('click', unlockAudio);
          window.removeEventListener('mousemove', unlockAudio);
          window.removeEventListener('keydown', unlockAudio);
          window.removeEventListener('touchstart', unlockAudio);
        };

        window.addEventListener('pointerdown', unlockAudio, { once: true });
        window.addEventListener('click', unlockAudio, { once: true });
        window.addEventListener('mousemove', unlockAudio, { once: true });
        window.addEventListener('keydown', unlockAudio, { once: true });
        window.addEventListener('touchstart', unlockAudio, { once: true });
      }
    };

    playWithSound();

    return () => {
      if (video) video.pause();
    };
  }, []);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const current = video.currentTime;

    // Form appears strictly after the voice completes at 9.25s
    if (current >= SPEECH_END_TIME && !showForm) {
      setShowForm(true);
    }

    // Freeze video at the final presentation pose
    if (current >= 9.85 && !isPausedAtEnd) {
      video.pause();
      setIsPausedAtEnd(true);
    }
  };

  const handleVideoEnded = () => {
    setShowForm(true);
    setIsPausedAtEnd(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please re-enter identical passwords.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      const regResponse = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: formData.role
      });

      // Two-step workflow for Restaurant Owners:
      // Creating an account creates credentials only. They log in to complete their restaurant profile.
      if (formData.role === 'ROLE_RESTAURANT' && regResponse?.role !== 'ROLE_ADMIN') {
        setSuccess('Account created successfully! Please sign in to complete your restaurant details and submit your documents.');
        try {
          localStorage.setItem('foodiego_last_registered_email', formData.email.trim().toLowerCase());
          if (formData.phone) {
            localStorage.setItem('foodiego_last_registered_phone', formData.phone.trim());
          }
        } catch (e) {}

        setTimeout(() => {
          navigate('/login', {
            replace: true,
            state: {
              email: formData.email,
              phone: formData.phone,
              role: 'ROLE_RESTAURANT'
            }
          });
        }, 1200);
        return;
      }

      // Two-step workflow for Delivery Partners:
      // Creating an account creates credentials only. They log in to enter vehicle and driving license details.
      if (formData.role === 'ROLE_DELIVERY' && regResponse?.role !== 'ROLE_ADMIN') {
        setSuccess('Account created successfully! Please sign in to complete your rider details and submit your documents.');
        setTimeout(() => {
          navigate('/login', {
            replace: true,
            state: {
              email: formData.email,
              role: 'ROLE_DELIVERY',
              notice: 'Step 1 complete! Please sign in to complete your rider details.'
            }
          });
        }, 1200);
        return;
      }

      // For Customers and first user (ROLE_ADMIN): auto-authenticate immediately
      try {
        const loggedInUser = await login(formData.email, formData.password);
        if (loggedInUser?.role === 'ROLE_ADMIN' || formData.role === 'ROLE_ADMIN') {
          setSuccess('Welcome, Super Administrator! Opening the Admin Console...');
          setTimeout(() => {
            navigate('/admin/dashboard', { replace: true });
          }, 800);
          return;
        } else {
          setSuccess('Account created successfully! Welcome to FoodWala...');
          setTimeout(() => {
            navigate('/', { replace: true });
          }, 800);
          return;
        }
      } catch (loginErr) {
        setSuccess('Account created successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 1200);
      }
    } catch (err) {
      if (err.response?.data?.details) {
        const firstErrorKey = Object.keys(err.response.data.details)[0];
        setError(err.response.data.details[firstErrorKey]);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (typeof err.response?.data === 'string') {
        setError(err.response.data);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('Registration failed. Please check your network or try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden text-white flex flex-col justify-between">
      {/* =========================================================================
          FULL-SCREEN BACKGROUND VIDEO LAYER (z-0, 100% VISIBLE)
          - Video covers entire background (not a side clip)
          - Character is aligned leftward (object-[15%_center] / object-[18%_center])
          - Generous space on the right so character and form NEVER overlap
          ========================================================================= */}
      <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <video
          ref={videoRef}
          src="/videos/signup.mp4"
          playsInline
          autoPlay
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleVideoEnded}
          onError={() => setShowForm(true)}
          className="w-full h-full object-cover object-[15%_center] sm:object-[18%_center] lg:object-[20%_center] block"
        />

        {/* Subtle dark gradient strictly on the right side behind where the sign-up card appears */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[50%] bg-gradient-to-r from-transparent via-black/45 to-black/85 pointer-events-none" />
        <div className="lg:hidden absolute inset-0 bg-black/45 pointer-events-none" />
      </div>

      {/* Top subtle navigation link (z-20) */}
      <div className="relative z-20 pt-20 sm:pt-24 px-4 sm:px-8 max-w-7xl mx-auto w-full flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/10 text-xs font-medium text-zinc-300 hover:text-white transition shadow-lg"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        {!showForm && (
          <button
            type="button"
            onClick={() => {
              setShowForm(true);
              if (videoRef.current) {
                videoRef.current.currentTime = SPEECH_END_TIME;
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-[#D6A34A]/40 text-xs font-medium text-[#D6A34A] hover:text-amber-300 transition shadow-lg cursor-pointer"
          >
            <span>Skip intro</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* =========================================================================
          MAIN STAGE:
          - During 0s to 9.25s: Completely clean screen!
            The character enters from the left and speaks with full sound.
          - At 9.25s (when speech completes & gestures right):
            The sign-up card smoothly animates into place on the right side.
          - Positioned to the right so it NEVER overlaps with the character!
          ========================================================================= */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 flex-1 flex items-center justify-end">
        <div className="w-full flex justify-center lg:justify-end pr-0 sm:pr-4 lg:pr-10 xl:pr-16">
          <AnimatePresence>
            {showForm && (
              <motion.div
                key="signup-form-card"
                initial={{ opacity: 0, x: 50, scale: 0.94, filter: 'blur(8px)' }}
                animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                transition={{
                  type: 'spring',
                  stiffness: 110,
                  damping: 20,
                  mass: 0.8
                }}
                className="w-full max-w-[460px] max-h-[85vh] overflow-y-auto no-scrollbar bg-black/80 backdrop-blur-2xl rounded-3xl border border-[#D6A34A]/40 p-6 sm:p-7 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9),0_0_50px_rgba(214,163,74,0.18)] relative"
              >
                {/* Decorative golden accent top line */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D6A34A] to-transparent" />

                {/* Header */}
                <div className="text-center mb-5">
                  <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Create an Account
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-zinc-300">
                    Join FoodieGo to taste the finest kitchens of Bangalore
                  </p>
                </div>

                {/* Role Selector Tabs */}
                <div className="mb-4">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                    Account Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleRoleSelect('ROLE_CUSTOMER')}
                      className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        formData.role === 'ROLE_CUSTOMER'
                          ? 'bg-[#F47B20]/20 border-[#F47B20] text-amber-400 shadow-sm'
                          : 'border-white/10 text-zinc-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <User className="w-4 h-4 mb-1" />
                      <span>Customer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRoleSelect('ROLE_RESTAURANT')}
                      className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        formData.role === 'ROLE_RESTAURANT'
                          ? 'bg-amber-500/20 border-[#D6A34A] text-amber-300 shadow-sm'
                          : 'border-white/10 text-zinc-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Store className="w-4 h-4 mb-1" />
                      <span>Restaurant</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRoleSelect('ROLE_DELIVERY')}
                      className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        formData.role === 'ROLE_DELIVERY'
                          ? 'bg-blue-500/20 border-blue-400 text-blue-300 shadow-sm'
                          : 'border-white/10 text-zinc-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Bike className="w-4 h-4 mb-1" />
                      <span>Rider</span>
                    </button>
                  </div>
                </div>

                {/* Error Alert */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 flex items-center gap-2 p-3 bg-red-950/70 border border-red-500/40 text-red-200 text-xs rounded-xl"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                    <span>{error}</span>
                  </motion.div>
                )}

                {/* Success Alert */}
                {success && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 flex items-center gap-2 p-3 bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs rounded-xl"
                  >
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
                    <span>{success}</span>
                  </motion.div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {/* Full Name */}
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                        <User className="w-4 h-4 text-[#D6A34A]" />
                      </div>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="w-full pl-10 pr-4 py-2 bg-zinc-900/80 border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A] focus:ring-1 focus:ring-[#D6A34A] transition-all"
                      />
                    </div>
                  </div>

                  {/* Email & Phone Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                          <Mail className="w-4 h-4 text-[#D6A34A]" />
                        </div>
                        <input
                          type="email"
                          name="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="you@example.com"
                          className="w-full pl-10 pr-3 py-2 bg-zinc-900/80 border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A] focus:ring-1 focus:ring-[#D6A34A] transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                        Phone Number
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                          <Phone className="w-4 h-4 text-[#D6A34A]" />
                        </div>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="9876543210"
                          className="w-full pl-10 pr-3 py-2 bg-zinc-900/80 border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A] focus:ring-1 focus:ring-[#D6A34A] transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Password & Confirm Password */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                          <Lock className="w-4 h-4 text-[#D6A34A]" />
                        </div>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          required
                          minLength={6}
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Min 6 characters"
                          className="w-full pl-10 pr-9 py-2 bg-zinc-900/80 border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A] focus:ring-1 focus:ring-[#D6A34A] transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-500 hover:text-zinc-300 transition cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                          <Lock className="w-4 h-4 text-[#D6A34A]" />
                        </div>
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          required
                          minLength={6}
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="Re-enter password"
                          className="w-full pl-10 pr-9 py-2 bg-zinc-900/80 border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A] focus:ring-1 focus:ring-[#D6A34A] transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-500 hover:text-zinc-300 transition cursor-pointer"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-3 py-3 px-4 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-[#F47B20] via-[#ea580c] to-[#D6A34A] hover:brightness-110 active:scale-[0.99] shadow-lg shadow-[#F47B20]/30 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>Creating Account...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Create Account</span>
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </>
                    )}
                  </button>
                </form>

                {/* Link to Login */}
                <div className="mt-4 text-center text-xs text-zinc-400">
                  Already have an account?{' '}
                  <Link
                    to="/login"
                    className="font-semibold text-[#D6A34A] hover:text-amber-300 transition underline underline-offset-2"
                  >
                    Sign In
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Empty bottom spacer */}
      <div className="h-6" />
    </div>
  );
};

export default Register;
