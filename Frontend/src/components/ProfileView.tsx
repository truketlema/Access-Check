import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { ReportFormat, UserProfile, WcagLevel } from '../types';

interface ProfileViewProps {
  user: UserProfile;
  onSave: (updated: UserProfile) => void | Promise<void>;
}

export function ProfileView({ user, onSave }: ProfileViewProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.role);
  const [organization, setOrganization] = useState(user.organization);
  const [defaultWcagTarget, setDefaultWcagTarget] = useState<WcagLevel>(
    user.preferences.defaultWcagTarget
  );
  const [defaultReportFormat, setDefaultReportFormat] = useState<ReportFormat>(
    user.preferences.defaultReportFormat
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    try {
      await onSave({
        ...user,
        name: name.trim() || user.name,
        email: email.trim() || user.email,
        role: role.trim() || user.role,
        organization: organization.trim() || user.organization,
        preferences: {
          ...user.preferences,
          defaultWcagTarget,
          defaultReportFormat,
        },
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2400);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save profile preferences.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 animate-rise-1">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F1E6]">
          Profile &amp; Preferences
        </h1>
        <p className="mt-1.5 text-sm text-[#C9C1AF]">
          Manage your account details, default WCAG target, and preferred report export format.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="atelier-card rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-center gap-4 pb-6 border-b border-[#2A261E]">
          <span
            aria-hidden="true"
            className="h-16 w-16 rounded-lg border border-[#D4AF37]/40 bg-[#16140F] flex items-center justify-center font-display text-2xl font-semibold text-[#ECC963] shrink-0"
          >
            {user.name.trim().charAt(0).toUpperCase()}
          </span>
          <div>
            <div className="font-display text-xl font-semibold text-[#F5F1E6]">{user.name}</div>
            <div className="text-sm text-[#C9C1AF]">
              {user.role} · {user.organization}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-[#F5F1E6] mb-1.5">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-11 px-3.5 rounded-md border border-[#3A3427] text-sm text-[#F5F1E6] bg-[#0B0A08] focus:border-[#ECC963]"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-[#F5F1E6] mb-1.5">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-11 px-3.5 rounded-md border border-[#3A3427] text-sm text-[#F5F1E6] bg-[#0B0A08] focus:border-[#ECC963]"
            />
          </div>

          <div>
            <label htmlFor="profile-role" className="block text-sm font-medium text-[#F5F1E6] mb-1.5">
              Role
            </label>
            <input
              id="profile-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full min-h-11 px-3.5 rounded-md border border-[#3A3427] text-sm text-[#F5F1E6] bg-[#0B0A08] focus:border-[#ECC963]"
            />
          </div>

          <div>
            <label htmlFor="profile-org" className="block text-sm font-medium text-[#F5F1E6] mb-1.5">
              Organization
            </label>
            <input
              id="profile-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full min-h-11 px-3.5 rounded-md border border-[#3A3427] text-sm text-[#F5F1E6] bg-[#0B0A08] focus:border-[#ECC963]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#2A261E] grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pref-wcag" className="block text-sm font-medium text-[#F5F1E6] mb-1.5">
              Default WCAG level
            </label>
            <select
              id="pref-wcag"
              value={defaultWcagTarget}
              onChange={(e) => setDefaultWcagTarget(e.target.value as WcagLevel)}
              className="w-full min-h-11 px-3 rounded-md border border-[#3A3427] bg-[#0B0A08] text-sm text-[#F5F1E6] focus:border-[#ECC963]"
            >
              <option value="A">WCAG 2.2 Level A</option>
              <option value="AA">WCAG 2.2 Level AA (Recommended)</option>
              <option value="AAA">WCAG 2.2 Level AAA</option>
            </select>
          </div>

          <div>
            <label htmlFor="pref-format" className="block text-sm font-medium text-[#F5F1E6] mb-1.5">
              Default export format
            </label>
            <select
              id="pref-format"
              value={defaultReportFormat}
              onChange={(e) => setDefaultReportFormat(e.target.value as ReportFormat)}
              className="w-full min-h-11 px-3 rounded-md border border-[#3A3427] bg-[#0B0A08] text-sm text-[#F5F1E6] focus:border-[#ECC963]"
            >
              <option value="html">HTML Report</option>
              <option value="json">JSON Data</option>
              <option value="csv">CSV Spreadsheet</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={isSaving}
            className="gold-button-luxe min-h-11 px-6 rounded-lg text-sm font-semibold cursor-pointer"
          >
            {isSaving ? 'Saving…' : 'Save Preferences'}
          </button>
          {savedNotice && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4ADE80]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Preferences saved</span>
            </span>
          )}
          {saveError && (
            <span role="alert" className="text-sm font-medium text-[#F87171]">
              {saveError}
            </span>
          )}
        </div>
      </form>

    </div>
  );
}
