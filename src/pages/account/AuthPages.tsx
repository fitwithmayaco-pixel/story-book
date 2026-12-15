import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useSEO } from '../../lib/seo';
import { Logo } from '../../components/Logo';

export function LoginPage() {
  useSEO({ title: 'Login' });
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || '/account';
  if (!authLoading && user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setErr('Supabase is not configured in .env yet.');
      return;
    }
    setLoading(true);
    setErr('');
    setInfo('');
    setUnconfirmed(false);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setLoading(false);
    if (error) {
      if (/email not confirmed/i.test(error.message)) {
        setUnconfirmed(true);
        setErr(
          'Your email is not confirmed yet. Check your inbox/Spam, resend below, or turn OFF "Confirm email" in Supabase Auth settings.',
        );
      } else {
        setErr(error.message);
      }
    } else {
      navigate(from, { replace: true });
    }
  };

  const handleResend = async () => {
    if (!supabase || !email.trim()) return;
    setErr('');
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/account` },
    });
    if (error) setErr(error.message);
    else setInfo('Confirmation email resent! Check Inbox & Spam.');
  };

  return (
    <AuthShell title="Welcome Back" subtitle="Sign in to access your library, wishlist and orders.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-navy/75 mb-1.5">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-navy/75">Password</label>
            <Link to="/forgot-password" className="text-xs text-lavender-dark hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-navy/15 pl-3.5 pr-10 py-2.5 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/50 hover:text-navy cursor-pointer"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        {err && <p className="text-xs text-rose-600 font-medium">{err}</p>}
        {info && <p className="text-xs text-emerald-700 font-medium">{info}</p>}
        {unconfirmed && (
          <button
            type="button"
            onClick={() => void handleResend()}
            className="w-full rounded-xl border border-navy/20 bg-cream-light hover:bg-cream text-navy font-semibold py-2.5 text-xs transition cursor-pointer"
          >
            Resend Confirmation Email
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-navy hover:bg-navy-dark text-cream font-semibold py-3 text-sm transition cursor-pointer"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <p className="text-xs text-center text-navy/70 mt-5">
        New to StoryNest?{' '}
        <Link to="/signup" className="text-lavender-dark font-semibold hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function SignUpPage() {
  useSEO({ title: 'Create Account' });
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [newsletter, setNewsletter] = useState(true);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!authLoading && user) {
    return <Navigate to="/account" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setErr('Supabase is not configured in .env yet.');
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    setLoading(true);
    setErr('');
    setMsg('');
    setNeedsConfirm(false);

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/account`,
        data: {
          full_name: fullName.trim(),
          newsletter_opt_in: newsletter,
        },
      },
    });
    setLoading(false);

    if (error) {
      setErr(error.message);
      return;
    }

    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setErr('An account with this email already exists. Please Sign In or reset your password.');
      return;
    }

    if (data.session) {
      navigate('/account', { replace: true });
    } else if (data.user) {
      setNeedsConfirm(true);
      setMsg(
        'Account created in Supabase, waiting for email confirmation! Check your inbox/Spam — or turn OFF "Confirm email" in Supabase Auth settings for instant login.',
      );
    } else {
      setErr('Signup could not be completed. Please try again.');
    }
  };

  const handleResend = async () => {
    if (!supabase || !email.trim()) return;
    setErr('');
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/account` },
    });
    if (error) setErr(error.message);
    else setMsg('Confirmation email resent! Check Inbox & Spam (Supabase free tier caps default emails at ~2/hour without custom SMTP).');
  };

  return (
    <AuthShell title="Create Your Account" subtitle="Save your favourite stories and track your purchases.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-navy/75 mb-1.5">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy/75 mb-1.5">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy/75 mb-1.5">
            Password (8+ characters, letters &amp; numbers)
          </label>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-navy/15 pl-3.5 pr-10 py-2.5 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/50 hover:text-navy cursor-pointer"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs text-navy/75 cursor-pointer">
          <input
            type="checkbox"
            checked={newsletter}
            onChange={(e) => setNewsletter(e.target.checked)}
            className="rounded border-navy/30"
          />
          Send me new releases &amp; free story alerts
        </label>
        {err && <p className="text-xs text-rose-600 font-medium">{err}</p>}
        {msg && <p className="text-xs text-emerald-700 font-medium">{msg}</p>}
        {needsConfirm && (
          <button
            type="button"
            onClick={() => void handleResend()}
            className="w-full rounded-xl border border-navy/20 bg-cream-light hover:bg-cream text-navy font-semibold py-2.5 text-xs transition cursor-pointer"
          >
            Resend Confirmation Email
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-navy hover:bg-navy-dark text-cream font-semibold py-3 text-sm transition cursor-pointer"
        >
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>
      <p className="text-xs text-center text-navy/70 mt-5">
        Already have an account?{' '}
        <Link to="/login" className="text-lavender-dark font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  useSEO({ title: 'Forgot Password' });
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setErr('');
    setMsg('');
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) setErr(error.message);
    else setMsg('If an account exists for that email, a password reset link has been sent.');
  };

  return (
    <AuthShell title="Reset Password" subtitle="Enter your email and we’ll send you a reset link.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-navy/75 mb-1.5">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
          />
        </div>
        {err && <p className="text-xs text-rose-600 font-medium">{err}</p>}
        {msg && <p className="text-xs text-emerald-700 font-medium">{msg}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-navy hover:bg-navy-dark text-cream font-semibold py-3 text-sm transition cursor-pointer"
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>
      <p className="text-xs text-center text-navy/70 mt-5">
        <Link to="/login" className="text-lavender-dark font-semibold hover:underline">
          Back to Sign In
        </Link>
      </p>
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  useSEO({ title: 'Set New Password' });
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErr('');
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setErr(error.message);
    else {
      setMsg('Password updated!');
      setTimeout(() => navigate('/account'), 1200);
    }
  };

  return (
    <AuthShell title="Set New Password" subtitle="Choose a strong new password for your account.">
      {authLoading ? (
        <p className="text-xs text-center text-navy/60 py-6">Verifying reset link...</p>
      ) : !user ? (
        <div className="text-center space-y-3 py-4">
          <p className="text-xs text-rose-600">
            This reset link is invalid or expired. Please request a new password reset link.
          </p>
          <Link to="/forgot-password" className="inline-block text-xs font-semibold text-lavender-dark underline">
            Request New Reset Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy/75 mb-1.5">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-navy/15 px-3.5 py-2.5 text-sm"
            />
          </div>
          {err && <p className="text-xs text-rose-600 font-medium">{err}</p>}
          {msg && <p className="text-xs text-emerald-700 font-medium">{msg}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-navy text-cream font-semibold py-3 text-sm cursor-pointer"
          >
            Update Password
          </button>
        </form>
      )}
    </AuthShell>
  );
}

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[75vh] bg-cream-light/60 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-navy/10 shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <Logo variant="light" className="h-9 w-auto" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-navy">{title}</h1>
          <p className="text-xs text-navy/65 mt-1">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
