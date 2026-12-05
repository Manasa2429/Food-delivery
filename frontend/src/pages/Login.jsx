import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import ApplicationStatusModal from '../components/auth/ApplicationStatusModal';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

const Login = () => {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [loading, setLoading] = useState(false);

  // Application Status Modal state (for waiting_video or rejected_video)
  const [approvalModal, setApprovalModal] = useState({
    isOpen: false,
    type: 'WAITING',
    role: 'ROLE_RESTAURANT',
    name: '',
    email: '',
    businessName: '',
    vehicleType: '',
    message: ''
  });

  // Form reveal state: triggered strictly after the boy finishes speaking at 7.60s
  const [showForm, setShowForm] = useState(false);
  const [isPausedAtEnd, setIsPausedAtEnd] = useState(false);

  const videoRef = useRef(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const from =
    location.state?.from?.pathname ||
    (typeof location.state?.from === 'string' ? location.state.from : null) ||
    '/';

  // In the updated login.mp4, the boy's voice completes at 7.60s, then points right
  const SPEECH_END_TIME = 7.60;

  // Autoplay with sound automatically on load (no scrolling required)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Default to unmuted sound
    video.muted = false;
    video.volume = 1.0;

    const startAutoplayWithAudio = async () => {
      try {
        video.muted = false;
        video.volume = 1.0;
        await video.play();
      } catch (err) {
        // If the browser strictly requires initial interaction on a cold reload,
        // start playback immediately so video is never blocked, and instantly unmute
        // on the very first mouse movement or interaction
        console.warn('Browser requires cursor interaction for unmuted audio:', err);
        video.muted = true;
        await video.play().catch(() => {});

        const instantUnmute = () => {
          if (videoRef.current) {
            videoRef.current.muted = false;
            videoRef.current.volume = 1.0;
            // If the user interacted within the first 1.5 seconds, rewind so they hear the full voice from the start
            if (videoRef.current.currentTime < 1.5 && !isPausedAtEnd) {
              videoRef.current.currentTime = 0;
            }
            videoRef.current.play().catch(() => {});
          }
          ['pointerdown', 'click', 'mousemove', 'keydown', 'touchstart'].forEach((evt) =>
            window.removeEventListener(evt, instantUnmute)
          );
        };

        ['pointerdown', 'click', 'mousemove', 'keydown', 'touchstart'].forEach((evt) =>
          window.addEventListener(evt, instantUnmute, { once: true, passive: true })
        );
      }
    };

    startAutoplayWithAudio();

    return () => {
      if (video) video.pause();
    };
  }, [isPausedAtEnd]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const current = video.currentTime;

    // Login box appears strictly after the boy's voice is completed!
    if (current >= SPEECH_END_TIME && !showForm) {
      setShowForm(true);
    }

    // Freeze video at final pose (boy pointing right at the login card)
    if (current >= 7.82 && !isPausedAtEnd) {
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
    setLoading(true);

    try {
      const userData = await login(email, password);
      const appStatus = userData?.applicationStatus || 'APPROVED';

      // 1. Two-step workflow routing for Restaurant Owners
      if (userData?.role === 'ROLE_RESTAURANT') {
        const contactEmail = userData?.email || email;
        const contactPhone = userData?.phone || location.state?.phone || localStorage.getItem('foodiego_last_registered_phone') || '';
        if (contactPhone) {
          try {
            localStorage.setItem('foodiego_last_registered_phone', contactPhone);
          } catch (e) {}
        }
        if (contactEmail) {
          try {
            localStorage.setItem('foodiego_last_registered_email', contactEmail);
          } catch (e) {}
        }

        if (appStatus === 'DRAFT') {
          navigate('/restaurant/onboarding', {
            replace: true,
            state: { email: contactEmail, phone: contactPhone }
          });
          return;
        }
        if (appStatus === 'CHANGES_REQUIRED') {
          navigate('/restaurant/onboarding', {
            replace: true,
            state: {
              changesRequired: true,
              feedback: userData.adminFeedback,
              email: contactEmail,
              phone: contactPhone
            }
          });
          return;
        }
        if (appStatus === 'PENDING' || appStatus === 'RESUBMITTED') {
          navigate('/application-status', {
            replace: true,
            state: {
              type: 'WAITING',
              role: 'ROLE_RESTAURANT',
              name: userData.name,
              email: userData.email,
              businessName: userData.businessName,
              submittedAt: userData.applicationSubmittedAt,
              referenceNumber: userData.restaurantId ? 'REST-' + userData.restaurantId.slice(-8).toUpperCase() : null
            }
          });
          return;
        }
        if (appStatus === 'REJECTED') {
          navigate('/application-status', {
            replace: true,
            state: {
              type: 'REJECTED',
              role: 'ROLE_RESTAURANT',
              name: userData.name,
              email: userData.email,
              businessName: userData.businessName,
              adminFeedback: userData.adminFeedback,
              reviewedAt: userData.applicationReviewedAt,
              referenceNumber: userData.restaurantId ? 'REST-' + userData.restaurantId.slice(-8).toUpperCase() : null
            }
          });
          return;
        }
        // If APPROVED:
        navigate('/restaurant/dashboard', { replace: true });
        return;
      }

      // 2. Two-step workflow routing for Delivery Partners
      if (userData?.role === 'ROLE_DELIVERY') {
        if (appStatus === 'DRAFT') {
          navigate('/delivery/onboarding', { replace: true });
          return;
        }
        if (appStatus === 'CHANGES_REQUIRED') {
          navigate('/delivery/onboarding', {
            replace: true,
            state: { changesRequired: true, feedback: userData.adminFeedback }
          });
          return;
        }
        if (appStatus === 'PENDING' || appStatus === 'RESUBMITTED') {
          navigate('/application-status', {
            replace: true,
            state: {
              type: 'WAITING',
              role: 'ROLE_DELIVERY',
              name: userData.name,
              email: userData.email,
              submittedAt: userData.applicationSubmittedAt,
              referenceNumber: userData.partnerId ? 'RIDER-' + userData.partnerId.slice(-8).toUpperCase() : null
            }
          });
          return;
        }
        if (appStatus === 'REJECTED') {
          navigate('/application-status', {
            replace: true,
            state: {
              type: 'REJECTED',
              role: 'ROLE_DELIVERY',
              name: userData.name,
              email: userData.email,
              adminFeedback: userData.adminFeedback,
              reviewedAt: userData.applicationReviewedAt,
              referenceNumber: userData.partnerId ? 'RIDER-' + userData.partnerId.slice(-8).toUpperCase() : null
            }
          });
          return;
        }
        // If APPROVED:
        navigate('/delivery/dashboard', { replace: true });
        return;
      }

      // 3. Other Roles: Super Admin & Customers
      if (userData?.role === 'ROLE_ADMIN' && !location.state?.from) {
        navigate('/admin/dashboard', { replace: true });
      } else if (location.state?.from) {
        navigate(location.state.from, { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      const errData = err.response?.data;
      const code = errData?.code;

      if (code === 'ACCOUNT_PENDING_APPROVAL' || errData?.error === 'Account Pending Approval') {
        navigate('/application-status', {
          replace: true,
          state: {
            type: 'WAITING',
            role: errData?.role || 'ROLE_RESTAURANT',
            name: errData?.name || '',
            email: errData?.email || email,
            businessName: errData?.businessName || '',
            vehicleType: errData?.vehicleType || ''
          }
        });
        return;
      }

      if (code === 'ACCOUNT_REJECTED' || errData?.error === 'Account Rejected' || errData?.error === 'Account Suspended or Rejected') {
        navigate('/application-status', {
          replace: true,
          state: {
            type: 'REJECTED',
            role: errData?.role || 'ROLE_RESTAURANT',
            name: errData?.name || '',
            email: errData?.email || email,
            businessName: errData?.businessName || '',
            vehicleType: errData?.vehicleType || ''
          }
        });
        return;
      }

      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('Login failed. Please check your credentials or network status.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden text-white flex flex-col justify-between">
      {/* =========================================================================
          FULL-SCREEN BACKGROUND VIDEO LAYER (z-0, 100% VISIBLE)
          - Video plays automatically in the background with sound (no scrolling needed)
          - Character is aligned leftward (object-[15%_center] / object-[18%_center])
          - Generous space on the right so character and form NEVER overlap
          ========================================================================= */}
      <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <video
          ref={videoRef}
          src="/videos/login.mp4"
          playsInline
          autoPlay
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleVideoEnded}
          className="w-full h-full object-cover object-[15%_center] sm:object-[18%_center] lg:object-[20%_center] block"
        />

        {/* Subtle dark gradient strictly on the right side behind where the login card appears */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[45%] bg-gradient-to-r from-transparent via-black/40 to-black/85 pointer-events-none" />
        <div className="lg:hidden absolute inset-0 bg-black/40 pointer-events-none" />
      </div>

      {/* Top navigation link */}
      <div className="relative z-20 pt-20 sm:pt-24 px-4 sm:px-8 max-w-7xl mx-auto w-full flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/10 text-xs font-medium text-zinc-300 hover:text-white transition shadow-lg"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* =========================================================================
          MAIN STAGE:
          - During 0s to 7.60s: Completely clean screen!
            The boy enters from the left and speaks with full sound automatically.
          - At 7.60s (after voice is completed & boy gestures right):
            The login card smoothly animates into place on the right with entrance animations.
          - Positioned to the right with ample margin so it NEVER overlaps with the boy!
          ========================================================================= */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex items-center justify-end">
        <div className="w-full flex justify-center lg:justify-end pr-0 sm:pr-4 lg:pr-12 xl:pr-20">
          <AnimatePresence>
            {showForm && (
              <motion.div
                key="login-form-card"
                initial={{ opacity: 0, x: 60, scale: 0.92, filter: 'blur(10px)' }}
                animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                transition={{
                  type: 'spring',
                  stiffness: 100,
                  damping: 18,
                  mass: 0.8
                }}
                className="w-full max-w-[410px] bg-black/80 backdrop-blur-2xl rounded-3xl border border-[#D6A34A]/40 p-7 sm:p-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9),0_0_50px_rgba(214,163,74,0.2)] relative overflow-hidden"
              >
                {/* Decorative golden accent top line with animated shimmer */}
                <motion.div
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ delay: 0.2, duration: 0.8, ease: 'easeOut' }}
                  className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D6A34A] to-transparent origin-center"
                />

                {/* Header */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.5 }}
                  className="text-center mb-6"
                >
                  <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Welcome back
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-zinc-300">
                    Sign in to taste the finest kitchens of Bangalore
                  </p>
                </motion.div>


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

                {/* Form with Staggered Input Animations */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Email Input */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.4 }}
                  >
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                        <Mail className="w-4 h-4 text-[#D6A34A]" />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/80 border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A] focus:ring-1 focus:ring-[#D6A34A] transition-all"
                      />
                    </div>
                  </motion.div>

                  {/* Password Input & Forgot password? */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.4 }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                        Password
                      </label>
                      <a
                        href="#forgot"
                        onClick={(e) => {
                          e.preventDefault();
                          alert('Password reset instructions will be sent to your email.');
                        }}
                        className="text-xs text-[#D6A34A] hover:underline"
                      >
                        Forgot password?
                      </a>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                        <Lock className="w-4 h-4 text-[#D6A34A]" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-2.5 bg-zinc-900/80 border border-white/10 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A] focus:ring-1 focus:ring-[#D6A34A] transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-500 hover:text-zinc-300 transition"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </motion.div>

                  {/* Submit Button with Hover Micro-interaction */}
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45, duration: 0.4 }}
                    type="submit"
                    disabled={loading}
                    className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-[#F47B20] via-[#ea580c] to-[#D6A34A] hover:brightness-110 active:scale-[0.99] shadow-lg shadow-[#F47B20]/30 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer group"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>Signing In...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </motion.button>
                </form>

                {/* Subtle link to Register */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.55, duration: 0.5 }}
                  className="mt-5 text-center text-xs text-zinc-400"
                >
                  Don't have an account?{' '}
                  <Link
                    to="/register"
                    className="font-semibold text-[#D6A34A] hover:text-amber-300 transition underline underline-offset-2"
                  >
                    Create an account
                  </Link>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Empty bottom spacer */}
      <div className="h-6" />

      {/* Application Status Modal (waiting_video or rejected_video) */}
      <ApplicationStatusModal
        isOpen={approvalModal.isOpen}
        onClose={() => setApprovalModal({ ...approvalModal, isOpen: false })}
        statusType={approvalModal.type}
        role={approvalModal.role}
        name={approvalModal.name}
        email={approvalModal.email}
        businessName={approvalModal.businessName}
        vehicleType={approvalModal.vehicleType}
        message={approvalModal.message}
        password={password}
      />
    </div>
  );
};

export default Login;
