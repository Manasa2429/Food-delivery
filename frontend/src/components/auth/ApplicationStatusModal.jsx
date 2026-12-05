import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { Home, Volume2, VolumeX } from 'lucide-react';

export default function ApplicationStatusModal({
  isOpen = true,
  onClose,
  statusType = 'WAITING', // 'WAITING' | 'REJECTED'
  role = 'ROLE_RESTAURANT',
  name = '',
  email = '',
  businessName = '',
  vehicleType = '',
  message = '',
  password = ''
}) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const videoRef = useRef(null);

  const [currentType, setCurrentType] = useState(statusType);
  const [isMuted, setIsMuted] = useState(false);
  const [approvedSuccess, setApprovedSuccess] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [isPausedAtEnd, setIsPausedAtEnd] = useState(false);

  useEffect(() => {
    setCurrentType(statusType);
  }, [statusType]);

  const isWaiting = currentType === 'WAITING';
  const videoSrc = isWaiting ? '/videos/waiting_video.mp4' : '/videos/rejected_video.mp4';
  const isRestaurant = role === 'ROLE_RESTAURANT';

  // Speech timing
  const SPEECH_END_TIME = isWaiting ? 8.8 : 7.4;
  const FREEZE_TIME = isWaiting ? 9.8 : 7.8;

  // Autoplay video with sound automatically on mount
  useEffect(() => {
    if (!isOpen) return;

    const video = videoRef.current;
    if (!video) return;

    setShowMessage(false);
    setIsPausedAtEnd(false);

    video.muted = false;
    video.volume = 1.0;

    const playWithSound = async () => {
      try {
        await video.play();
        setIsMuted(false);
      } catch (err) {
        video.muted = true;
        setIsMuted(true);
        await video.play().catch(() => {});

        const unlockAudio = () => {
          if (videoRef.current) {
            videoRef.current.muted = false;
            videoRef.current.volume = 1.0;
            setIsMuted(false);
            videoRef.current.play().catch(() => {});
          }
          ['pointerdown', 'click', 'mousemove', 'keydown', 'touchstart'].forEach((evt) =>
            window.removeEventListener(evt, unlockAudio)
          );
        };

        ['pointerdown', 'click', 'mousemove', 'keydown', 'touchstart'].forEach((evt) =>
          window.addEventListener(evt, unlockAudio, { once: true, passive: true })
        );
      }
    };

    playWithSound();

    return () => {
      if (video) video.pause();
    };
  }, [videoSrc, isOpen]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const current = video.currentTime;

    if (current >= SPEECH_END_TIME && !showMessage) {
      setShowMessage(true);
    }

    if (current >= FREEZE_TIME && !isPausedAtEnd) {
      video.pause();
      setIsPausedAtEnd(true);
    }
  };

  const handleVideoEnded = () => {
    setShowMessage(true);
    setIsPausedAtEnd(true);
  };

  const handleToggleMute = () => {
    if (videoRef.current) {
      const nextMuted = !videoRef.current.muted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  };

  const handleGoHome = () => {
    if (onClose) onClose();
    try {
      logout();
    } catch (e) {}
    navigate('/', { replace: true });
  };

  useEffect(() => {
    if (!email || approvedSuccess || !isOpen) return;

    let isMounted = true;
    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/auth/status?email=${encodeURIComponent(email)}`);
        const data = res.data;
        if (!isMounted) return;

        if (data.isApproved || data.status === 'ACTIVE') {
          setApprovedSuccess(true);
          setShowMessage(true);
          setTimeout(() => {
            if (isRestaurant) {
              navigate('/restaurant/dashboard', { replace: true });
            } else {
              navigate('/delivery/dashboard', { replace: true });
            }
          }, 2000);
        } else if (data.isRejected || data.status === 'SUSPENDED') {
          setCurrentType('REJECTED');
        }
      } catch (err) {
        // Silently poll
      }
    }, 6000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [email, approvedSuccess, isOpen, isRestaurant, navigate]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-40 flex flex-col justify-between items-center w-full min-h-screen overflow-hidden text-white">
        {/* =========================================================================
            FULL-SCREEN BACKGROUND VIDEO LAYER (z-0, 100% CLEAR, NO BLACK SHADE)
            ========================================================================= */}
        <div className="fixed inset-0 w-full h-full -z-0 overflow-hidden pointer-events-none select-none">
          <video
            key={videoSrc}
            ref={videoRef}
            src={videoSrc}
            autoPlay
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            className="w-full h-full object-cover object-center block"
          />
        </div>

        {/* =========================================================================
            COMPACT SIDE MESSAGE (Side of the girl, ZERO OVERLAP):
            - Appears only after girl completes speech
            - Displays ONLY "Application Under Review" and "Back to Homepage"
            ========================================================================= */}
        <div className="fixed right-4 sm:right-8 md:right-12 lg:right-16 xl:right-24 top-[50%] -translate-y-1/2 z-20">
          <AnimatePresence>
            {showMessage && (
              <motion.div
                key="modal-status-card"
                initial={{ opacity: 0, x: 50, scale: 0.94, filter: 'blur(8px)' }}
                animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 50, scale: 0.94, filter: 'blur(8px)' }}
                transition={{
                  type: 'spring',
                  stiffness: 100,
                  damping: 18,
                  mass: 0.8
                }}
                className={`w-[280px] sm:w-[320px] rounded-3xl p-6 sm:p-7 backdrop-blur-2xl shadow-2xl relative overflow-hidden text-center ${
                  approvedSuccess
                    ? 'bg-black/85 border border-emerald-500/50 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(16,185,129,0.3)]'
                    : isWaiting
                    ? 'bg-black/85 border border-[#D6A34A]/50 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(214,163,74,0.3)]'
                    : 'bg-black/85 border border-rose-500/50 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(239,68,68,0.3)]'
                }`}
              >
                {/* Top Shimmer Line */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
                    approvedSuccess
                      ? 'from-transparent via-emerald-400 to-transparent'
                      : isWaiting
                      ? 'from-transparent via-[#D6A34A] to-transparent'
                      : 'from-transparent via-rose-500 to-transparent'
                  }`}
                />

                {/* Status Indicator Dot */}
                <div className="flex items-center justify-center gap-2 mb-3">
                  <span className="relative flex h-3 w-3">
                    <span
                      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        approvedSuccess
                          ? 'bg-emerald-400'
                          : isWaiting
                          ? 'bg-[#D6A34A]'
                          : 'bg-rose-500'
                      }`}
                    />
                    <span
                      className={`relative inline-flex rounded-full h-3 w-3 ${
                        approvedSuccess
                          ? 'bg-emerald-400'
                          : isWaiting
                          ? 'bg-[#D6A34A]'
                          : 'bg-rose-500'
                      }`}
                    />
                  </span>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      approvedSuccess
                        ? 'text-emerald-400'
                        : isWaiting
                        ? 'text-[#D6A34A]'
                        : 'text-rose-400'
                    }`}
                  >
                    {approvedSuccess
                      ? 'Approved'
                      : isWaiting
                      ? 'In Review'
                      : 'Decision'}
                  </span>
                </div>

                {/* Headline: ONLY "Application Under Review" */}
                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-6">
                  {approvedSuccess
                    ? 'Application Approved!'
                    : isWaiting
                    ? 'Application Under Review'
                    : 'Application Not Approved'}
                </h2>

                {/* Back to Homepage Button */}
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="w-full py-3.5 px-5 rounded-2xl font-bold text-xs sm:text-sm text-black bg-gradient-to-r from-[#F47B20] via-[#ea580c] to-[#D6A34A] hover:brightness-110 active:scale-[0.98] transition-all shadow-xl shadow-[#F47B20]/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>Back to Homepage</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* =========================================================================
            AUDIO TOGGLE CONTROL (Bottom-Right)
            ========================================================================= */}
        <button
          type="button"
          onClick={handleToggleMute}
          className="fixed bottom-6 right-6 sm:right-8 z-20 p-3 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-xl border border-white/20 hover:border-[#D6A34A]/50 text-white transition-all shadow-xl cursor-pointer"
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-zinc-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#D6A34A]" />
          )}
        </button>
      </div>
    </AnimatePresence>
  );
}
