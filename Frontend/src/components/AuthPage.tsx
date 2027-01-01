'use client';

import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import type { UserProfile } from '../types';
import { loginApiUser, registerApiUser } from '../lib/api';
import { AccessCheckLogo } from './Logo';

interface AuthPageProps {
  initialMode: 'login' | 'register';
  onSuccess: (user: UserProfile, message: string) => void | Promise<void>;
  onBack: () => void;
}

export function AuthPage({ initialMode, onSuccess, onBack }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const profile =
        mode === 'register'
          ? await registerApiUser({
              name: name.trim(),
              email: trimmedEmail,
              password,
              organization: organization.trim() || 'Independent',
            })
          : await loginApiUser({ email: trimmedEmail, password });
      await onSuccess(
        profile,
        mode === 'register' ? `Account created for ${profile.name}.` : `Signed in as ${profile.name}.`
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : 'Unable to authenticate. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#070706] text-[#F7F3E8] flex flex-col overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#070706] via-[#0D0C09] to-[#070706]"
        />
      </div>

      <header className="relative z-10 bg-[#070706]/75 backdrop-blur-md border-b border-[#D4AF37]/15">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#CCC3B0] hover:text-[#F2D479] cursor-pointer whitespace-nowrap transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to AccessCheck</span>
          </button>
          <span className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-[#F7F3E8] whitespace-nowrap">
            <AccessCheckLogo size={30} />
            <span>AccessCheck</span>
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-14">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="atelier-card w-full max-w-md rounded-2xl p-8 backdrop-blur-xl"
        >
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F7F3E8]">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="mt-2 text-sm text-[#CCC3B0] leading-relaxed">
            {mode === 'login'
              ? 'Open your dashboard, scan history, and downloadable accessibility reports.'
              : 'Save scan history, track score trends, and customize WCAG reporting preferences.'}
          </p>

          <div
            role="tablist"
            aria-label="Authentication mode"
            className="relative mt-6 grid grid-cols-2 p-1 bg-[#1A1712] border border-[#2A251C] rounded-lg"
          >
            {(['login', 'register'] as const).map((item) => {
              const active = mode === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMode(item);
                    setError(null);
                  }}
                  className={`relative min-h-9 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                    active ? 'text-[#090806]' : 'text-[#CCC3B0] hover:text-[#F7F3E8]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="authTabPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md gold-button-luxe"
                    />
                  )}
                  <span className="relative z-10">
                    {item === 'login' ? 'Sign In' : 'Register'}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-sm font-medium text-[#F7F3E8] mb-1.5">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-11 px-3.5 rounded-lg border border-[#3A3427] text-sm text-[#F7F3E8] bg-[#0B0A08] placeholder:text-[#7D7666] focus:border-[#F2D479]"
                  placeholder="Ada Lovelace"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-[#F7F3E8] mb-1.5">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-11 px-3.5 rounded-lg border border-[#3A3427] text-sm text-[#F7F3E8] bg-[#0B0A08] placeholder:text-[#7D7666] focus:border-[#F2D479]"
                placeholder="you@organization.org"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-org" className="block text-sm font-medium text-[#F7F3E8] mb-1.5">
                  Organization (optional)
                </label>
                <input
                  id="auth-org"
                  type="text"
                  autoComplete="organization"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full min-h-11 px-3.5 rounded-lg border border-[#3A3427] text-sm text-[#F7F3E8] bg-[#0B0A08] placeholder:text-[#7D7666] focus:border-[#F2D479]"
                  placeholder="CivicWeb Collective"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-[#F7F3E8] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-11 pl-3.5 pr-11 rounded-lg border border-[#3A3427] text-sm text-[#F7F3E8] bg-[#0B0A08] placeholder:text-[#7D7666] focus:border-[#F2D479]"
                  placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-0 top-0 h-11 w-11 inline-flex items-center justify-center text-[#CCC3B0] hover:text-[#F2D479] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium text-[#F87171]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="gold-button-luxe w-full min-h-11 rounded-lg text-sm font-semibold cursor-pointer"
            >
              {isSubmitting
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

        </motion.div>
      </main>
    </div>
  );
}
