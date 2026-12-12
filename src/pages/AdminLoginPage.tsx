import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import { StudyPointSunMark } from '../components/PlayfulIllustrations';
import { useAuth } from '../context/AuthContext';
import { ADMIN_BOOTSTRAP_EMAIL } from '../lib/firebase';

export function AdminLoginPage() {
  const {
    user,
    isAdmin,
    checkingAdmin,
    authError,
    clearAuthError,
    loginWithEmail,
    loginWithGoogle,
    sendVerificationToCurrentUser,
    logout,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
    } catch {
      // Error surfaced via authError
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch {
      // Error surfaced via authError
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendVerification = async () => {
    setSubmitting(true);
    try {
      await sendVerificationToCurrentUser();
      setVerificationSent(true);
    } catch {
      // Error surfaced via authError
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingAdmin) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-slate-700 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
          <span>Verifying administrator access...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-amber-50/40 flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center space-y-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Study Point Website</span>
          </Link>
          <div className="flex items-center justify-center gap-2.5">
            <StudyPointSunMark className="w-10 h-10" />
            <span className="font-display text-2xl font-bold text-slate-900">
              Study Point Admin
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Authorized administrator sign-in for enquiries, students, and
            faculty records.
          </p>
        </div>

        {/* If signed in but NOT authorized admin */}
        {user && !isAdmin && (
          <div className="bg-white border border-amber-300 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="text-base font-bold text-slate-900">
                  Admin Authorization Required
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Signed in as{' '}
                  <span className="font-semibold text-slate-900">
                    {user.email || user.uid}
                  </span>
                  . This account is not currently authorized as a Study Point
                  administrator.
                </p>
              </div>
            </div>

            {user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL &&
              !user.emailVerified && (
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-slate-700 space-y-2">
                  <p>
                    Your administrator email requires verification before
                    accessing Firestore records.
                  </p>
                  {verificationSent ? (
                    <p className="font-semibold text-emerald-700">
                      Verification email sent. Verify your inbox, then sign out
                      and sign back in.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendVerification}
                      disabled={submitting}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-700 transition-colors"
                    >
                      Send Verification Email
                    </button>
                  )}
                </div>
              )}

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">
                Account UID (for Firestore admins collection):
              </p>
              <code className="block font-mono text-[11px] bg-white px-2 py-1 rounded border border-slate-200 break-all select-all">
                {user.uid}
              </code>
            </div>

            <button
              type="button"
              onClick={logout}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out &amp; Switch Account</span>
            </button>
          </div>
        )}

        {/* Login Form */}
        {!user && (
          <div className="bg-white border border-sky-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      clearAuthError();
                      setEmail(e.target.value);
                    }}
                    placeholder="admin@studypoint.in"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      clearAuthError();
                      setPassword(e.target.value);
                    }}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-sky-50/30 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <span>Sign In with Email</span>
                )}
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="shrink-0 mx-3 text-xs text-slate-400">or</span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50/60 text-slate-800 text-sm font-semibold transition-colors"
            >
              <span>Sign In with Google</span>
            </button>

            {/* Setup Guide for enabling Email/Password in Firebase Console */}
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowSetupGuide((prev) => !prev)}
                className="w-full flex items-center justify-between text-xs font-medium text-slate-500 hover:text-sky-700 py-1"
              >
                <span>Firebase Email/Password Setup Guide</span>
                {showSetupGuide ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
              {showSetupGuide && (
                <ol className="mt-2 space-y-1.5 text-xs text-slate-600 list-decimal list-inside leading-relaxed bg-sky-50/60 p-3 rounded-xl border border-sky-100">
                  <li>
                    Open Firebase Console → <strong>Authentication</strong> →{' '}
                    <strong>Sign-in method</strong> and enable{' '}
                    <strong>Email/Password</strong>.
                  </li>
                  <li>
                    Under <strong>Users</strong>, add an admin email &amp;
                    password.
                  </li>
                  <li>
                    For additional admins beyond{' '}
                    <span className="font-mono">{ADMIN_BOOTSTRAP_EMAIL}</span>,
                    add a document in Firestore{' '}
                    <span className="font-mono">admins/&#123;uid&#125;</span>{' '}
                    with <span className="font-mono">role: "admin"</span>.
                  </li>
                </ol>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
