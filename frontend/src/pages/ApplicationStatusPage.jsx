import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Volume2, VolumeX, FileText, LogOut, RefreshCw, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

export default function ApplicationStatusPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const videoRef = useRef(null);

  // Extract params from location state or query params
  const queryParams = new URLSearchParams(location.search);
  const typeParam = queryParams.get('type')?.toUpperCase() || location.state?.type || 'WAITING';
  const roleParam = queryParams.get('role')?.toUpperCase() || location.state?.role || user?.role || 'ROLE_RESTAURANT';
  const emailParam = queryParams.get('email') || location.state?.email || user?.email || '';

  const [currentType, setCurrentType] = useState(typeParam);
  const [adminFeedback, setAdminFeedback] = useState(location.state?.adminFeedback || user?.adminFeedback || '');
  const [submittedAt, setSubmittedAt] = useState(location.state?.submittedAt || '');
  const [reviewedAt, setReviewedAt] = useState(location.state?.reviewedAt || '');
  const [referenceNumber, setReferenceNumber] = useState(location.state?.referenceNumber || '');
  const [isMuted, setIsMuted] = useState(false);
  const [approvedSuccess, setApprovedSuccess] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [isPausedAtEnd, setIsPausedAtEnd] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);

  useEffect(() => {
    if (location.state?.type) {
      setCurrentType(location.state.type);
    } else if (queryParams.get('type')) {
      setCurrentType(queryParams.get('type').toUpperCase());
    }
  }, [location.state, location.search]);

  const isWaiting = currentType === 'WAITING' || currentType === 'PENDING';
  const isRejected = currentType === 'REJECTED';
  const isChangesRequired = currentType === 'CHANGES_REQUIRED';
  const videoSrc = isWaiting ? '/videos/waiting_video.mp4' : '/videos/rejected_video.mp4';
  const isRestaurant = roleParam === 'ROLE_RESTAURANT';

  // Speech timing:
  // WAITING speech wraps up at 8.8s; video freezes in pose at 9.8s
  // REJECTED speech wraps up at 7.4s; video freezes in pose at 7.8s
  const SPEECH_END_TIME = isWaiting ? 8.8 : 7.4;
  const FREEZE_TIME = isWaiting ? 9.8 : 7.8;

  // Format date helper
  const formatDate = (isoString) => {
    if (!isoString) return null;
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return null;
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch (e) {
      return null;
    }
  };

  // Autoplay video with sound automatically on redirect
  useEffect(() => {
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
        // Fallback for strict browser autoplay policies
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
  }, [videoSrc]);

  // Video time tracking: reveal message after speech, freeze at presentation pose
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const current = video.currentTime;

    // Reveal side message smoothly after the girl completes speaking
    if (current >= SPEECH_END_TIME && !showMessage) {
      setShowMessage(true);
    }

    // Freeze video at the final presentation pose
    if (current >= FREEZE_TIME && !isPausedAtEnd) {
      video.pause();
      setIsPausedAtEnd(true);
    }
  };

  const handleVideoEnded = () => {
    setShowMessage(true);
    setIsPausedAtEnd(true);
  };

  // Toggle video sound
  const handleToggleMute = () => {
    if (videoRef.current) {
      const nextMuted = !videoRef.current.muted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  };

  // Logout and return to login
  const handleLogout = () => {
    try {
      logout();
    } catch (e) {}
    navigate('/login', { replace: true });
  };

  // View submitted application details
  const handleViewApplication = () => {
    if (isRestaurant) {
      navigate(`/restaurant/onboarding?viewOnly=true${emailParam ? `&email=${encodeURIComponent(emailParam)}` : ''}`, {
        state: { viewOnly: true, email: emailParam }
      });
    } else {
      navigate(`/delivery/onboarding?viewOnly=true${emailParam ? `&email=${encodeURIComponent(emailParam)}` : ''}`, {
        state: { viewOnly: true, email: emailParam }
      });
    }
  };

  // Edit and resubmit application
  const handleEditAndResubmit = () => {
    if (isRestaurant) {
      navigate(`/restaurant/onboarding?changesRequired=true${emailParam ? `&email=${encodeURIComponent(emailParam)}` : ''}`, {
        replace: true,
        state: { changesRequired: true, feedback: adminFeedback, email: emailParam }
      });
    } else {
      navigate(`/delivery/onboarding?changesRequired=true${emailParam ? `&email=${encodeURIComponent(emailParam)}` : ''}`, {
        replace: true,
        state: { changesRequired: true, feedback: adminFeedback, email: emailParam }
      });
    }
  };

  // Fetch status details from backend
  const fetchStatusDetails = async () => {
    if (!emailParam) return;
    try {
      const res = await api.get(`/auth/status?email=${encodeURIComponent(emailParam)}`);
      const data = res.data;
      if (data) {
        if (data.adminFeedback) setAdminFeedback(data.adminFeedback);
        if (data.applicationSubmittedAt) setSubmittedAt(data.applicationSubmittedAt);
        if (data.applicationReviewedAt) setReviewedAt(data.applicationReviewedAt);
        if (data.referenceNumber) setReferenceNumber(data.referenceNumber);

        if (data.isApproved || data.applicationStatus === 'APPROVED') {
          setApprovedSuccess(true);
          setShowMessage(true);
          setTimeout(() => {
            if (isRestaurant) {
              navigate('/restaurant/dashboard', { replace: true });
            } else {
              navigate('/delivery/dashboard', { replace: true });
            }
          }, 1500);
        } else if (data.applicationStatus === 'CHANGES_REQUIRED') {
          setCurrentType('CHANGES_REQUIRED');
        } else if (data.isRejected || data.applicationStatus === 'REJECTED') {
          setCurrentType('REJECTED');
        }
      }
    } catch (e) {
      // Quiet fail
    }
  };

  // Immediate Status Check
  const checkStatusNow = async () => {
    setCheckingStatus(true);
    await fetchStatusDetails();
    setCheckingStatus(false);
  };

  // Fetch on mount and poll periodically
  useEffect(() => {
    fetchStatusDetails();

    if (!emailParam || approvedSuccess) return;

    const interval = setInterval(() => {
      fetchStatusDetails();
    }, 6000);

    return () => clearInterval(interval);
  }, [emailParam, approvedSuccess]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden text-[#FFF7ED] flex flex-col justify-between bg-[#17191C]">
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
          APPLICATION STATUS CARD (Side overlay, clean framing)
          ========================================================================= */}
      <div className="fixed right-4 sm:right-8 md:right-12 lg:right-16 xl:right-24 top-[50%] -translate-y-1/2 z-20">
        <AnimatePresence>
          {showMessage && (
            <motion.div
              key="status-card"
              initial={{ opacity: 0, x: 50, scale: 0.94, filter: 'blur(8px)' }}
              animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 50, scale: 0.94, filter: 'blur(8px)' }}
              transition={{
                type: 'spring',
                stiffness: 100,
                damping: 18,
                mass: 0.8
              }}
              className={`w-[300px] sm:w-[350px] rounded-3xl p-6 sm:p-7 backdrop-blur-2xl shadow-2xl relative overflow-hidden text-center ${
                approvedSuccess
                  ? 'bg-[#17191C]/90 border border-emerald-500/50 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(16,185,129,0.3)]'
                  : isWaiting
                  ? 'bg-[#17191C]/90 border border-[#E7B96B]/50 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(231,185,107,0.3)]'
                  : 'bg-[#17191C]/90 border border-rose-500/50 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(239,68,68,0.3)]'
              }`}
            >
              {/* Top Accent Gradient Line */}
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
                  approvedSuccess
                    ? 'from-transparent via-emerald-400 to-transparent'
                    : isWaiting
                    ? 'from-transparent via-[#E7B96B] to-transparent'
                    : 'from-transparent via-rose-500 to-transparent'
                }`}
              />

              {/* Status Indicator Badge */}
              <div className="flex items-center justify-center gap-2 mb-3">
                <span className="relative flex h-3 w-3">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      approvedSuccess
                        ? 'bg-emerald-400'
                        : isWaiting
                        ? 'bg-[#E7B96B]'
                        : 'bg-rose-500'
                    }`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-3 w-3 ${
                      approvedSuccess
                        ? 'bg-emerald-400'
                        : isWaiting
                        ? 'bg-[#E7B96B]'
                        : 'bg-rose-500'
                    }`}
                  />
                </span>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    approvedSuccess
                      ? 'text-emerald-400'
                      : isWaiting
                      ? 'text-[#E7B96B]'
                      : isChangesRequired
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {approvedSuccess
                    ? 'Approved'
                    : isWaiting
                    ? 'Under Review'
                    : isChangesRequired
                    ? 'Changes Required'
                    : 'Not Approved'}
                </span>
              </div>

              {/* Headline */}
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#FFF7ED] tracking-tight mb-2">
                {approvedSuccess
                  ? 'Application Approved!'
                  : isWaiting
                  ? 'Your application is under review!'
                  : isChangesRequired
                  ? 'Changes Requested'
                  : 'Sorry, your application was not approved.'}
              </h2>

              {/* Informative Subtitle */}
              {isWaiting && !approvedSuccess && (
                <p className="text-xs text-zinc-300 mb-4 leading-relaxed">
                  Our team is checking your details and documents. We will let you know once a decision has been made.
                </p>
              )}

              {(isRejected || isChangesRequired) && (
                <p className="text-xs text-zinc-300 mb-3 leading-relaxed">
                  Please check the reason given by our team. You can correct the required details and submit your application again.
                </p>
              )}

              {/* Metadata Box (Dates, Status, Reference, Feedback) */}
              <div className="p-3.5 my-3 rounded-2xl bg-black/60 border border-white/10 text-left space-y-2 text-xs">
                {/* Reference Number */}
                {referenceNumber && (
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 text-[11px]">Reference No.</span>
                    <span className="font-mono font-semibold text-[#E7B96B] text-[11px]">{referenceNumber}</span>
                  </div>
                )}

                {/* Submitted Date for Pending */}
                {isWaiting && (
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 text-[11px] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#E7B96B]" /> Submitted On
                    </span>
                    <span className="font-medium text-zinc-200 text-[11px]">
                      {formatDate(submittedAt) || 'Under Review'}
                    </span>
                  </div>
                )}

                {/* Decision Date for Rejected */}
                {(isRejected || isChangesRequired) && reviewedAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 text-[11px] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-rose-400" /> Decision Date
                    </span>
                    <span className="font-medium text-zinc-200 text-[11px]">
                      {formatDate(reviewedAt)}
                    </span>
                  </div>
                )}

                {/* Rejection / Feedback Reason */}
                {(isRejected || isChangesRequired) && (
                  <div className="pt-2 border-t border-white/10">
                    <span className="text-[10px] uppercase font-bold text-rose-400 block mb-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Rejection Reason
                    </span>
                    <p className="text-xs text-zinc-200 leading-snug">
                      {adminFeedback || 'Please contact our support team for details regarding your application.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 mt-4">
                {/* Edit & Resubmit (For Rejected or Changes Required) */}
                {(isRejected || isChangesRequired) && (
                  <button
                    type="button"
                    onClick={handleEditAndResubmit}
                    className="w-full py-2.5 px-4 rounded-2xl font-bold text-xs text-white bg-gradient-to-r from-[#F36B38] to-[#E7B96B] hover:brightness-110 active:scale-[0.98] transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Edit and Resubmit Application</span>
                  </button>
                )}

                {/* Check Status Now Button (For Pending) */}
                {isWaiting && !approvedSuccess && (
                  <button
                    type="button"
                    onClick={checkStatusNow}
                    disabled={checkingStatus}
                    className="w-full py-2.5 px-4 rounded-2xl font-bold text-xs text-[#E7B96B] bg-[#E7B96B]/15 hover:bg-[#E7B96B]/25 border border-[#E7B96B]/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {checkingStatus ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-[#E7B96B] border-t-transparent rounded-full animate-spin" />
                        <span>Checking status...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Check Status Now</span>
                      </>
                    )}
                  </button>
                )}

                {/* View Application Details Button */}
                <button
                  type="button"
                  onClick={handleViewApplication}
                  className="w-full py-2.5 px-4 rounded-2xl font-semibold text-xs text-zinc-200 hover:text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-zinc-300" />
                  <span>View Submitted Application</span>
                </button>

                {/* Log Out Button */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2 px-4 rounded-2xl font-medium text-xs text-zinc-400 hover:text-rose-300 bg-transparent hover:bg-white/5 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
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
        className="fixed bottom-6 right-6 sm:right-8 z-20 p-3 rounded-full bg-[#17191C]/70 hover:bg-[#17191C]/90 backdrop-blur-xl border border-white/20 hover:border-[#E7B96B]/50 text-white transition-all shadow-xl cursor-pointer"
        title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-zinc-400" />
        ) : (
          <Volume2 className="w-4 h-4 text-[#E7B96B]" />
        )}
      </button>
    </div>
  );
}
