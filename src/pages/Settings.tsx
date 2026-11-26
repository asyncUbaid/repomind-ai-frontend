import { FormEvent, useEffect, useState } from "react";
import { KeyRound, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import { ErrorState, LoadingState } from "../components/States";
import { changePassword, getMe } from "../services/auth";
import type { UserProfile } from "../types";

export function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile>();
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getMe()
      .then((user) => {
        if (active) setProfile(user);
      })
      .catch((err) => {
        if (active) setProfileError(err.response?.data?.detail || "Could not load your profile");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  async function submitPassword(event: FormEvent) {
    event.preventDefault();
    setPasswordError("");
    setSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Your password has been changed.");
    } catch (err: any) {
      setPasswordError(err.response?.data?.detail || "Could not change your password");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-8 md:p-12"><LoadingState label="Loading your settings..." /></div>;

  const initials = profile
    ? (profile.name.trim() || profile.email).split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("")
    : "";

  return (
    <div className="page-wrap mx-auto w-full max-w-5xl px-5 py-7 sm:px-8 md:px-10 md:py-10">
      <header className="mb-8">
        <p className="eyebrow">PREFERENCES</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Settings<span className="text-teal-300">.</span></h1>
        <p className="mt-2 text-sm text-slate-400">Manage your account details and security.</p>
      </header>

      <div className="grid gap-5">
        <section className="settings-card rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="settings-icon"><UserRound className="h-[18px] w-[18px]" /></span>
            <div>
              <h2 className="font-semibold text-slate-100">Your profile</h2>
              <p className="mt-0.5 text-xs text-slate-500">The account details associated with your profile.</p>
            </div>
          </div>

          {profileError && <ErrorState message={profileError} />}
          {profile && (
            <div className="profile-summary flex flex-col gap-5 rounded-xl p-4 sm:flex-row sm:items-center">
              <div className="profile-avatar">{initials}</div>
              <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="settings-label">Name</p>
                  <p className="mt-1 truncate text-sm font-medium text-slate-200">{profile.name}</p>
                </div>
                <div className="min-w-0">
                  <p className="settings-label">Email address</p>
                  <p className="mt-1 truncate text-sm font-medium text-slate-200">{profile.email}</p>
                </div>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-300/10 bg-emerald-300/[0.05] px-2.5 py-1 text-[11px] text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Account
              </span>
            </div>
          )}
        </section>

        <section className="settings-card rounded-2xl p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="settings-icon settings-icon-violet"><KeyRound className="h-[18px] w-[18px]" /></span>
            <div>
              <h2 className="font-semibold text-slate-100">Change password</h2>
              <p className="mt-0.5 text-xs text-slate-500">Choose a strong password you don’t use elsewhere.</p>
            </div>
          </div>

          <form onSubmit={submitPassword} className="max-w-xl">
            {passwordError && <div className="mb-4"><ErrorState message={passwordError} /></div>}
            {success && <p role="status" className="settings-success mb-4">{success}</p>}

            <label className="settings-label block">
              Current password
              <input
                className="settings-input mt-2 w-full rounded-xl px-3.5 py-3 text-sm"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
              />
            </label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="settings-label block">
                New password
                <input
                  className="settings-input mt-2 w-full rounded-xl px-3.5 py-3 text-sm"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  required
                />
              </label>
              <label className="settings-label block">
                Confirm new password
                <input
                  className="settings-input mt-2 w-full rounded-xl px-3.5 py-3 text-sm"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                />
              </label>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="submit" disabled={saving} className="primary-button disabled:cursor-not-allowed disabled:opacity-50">
                <LockKeyhole className="h-4 w-4" />
                {saving ? "Updating password..." : "Update password"}
              </button>
              <span className="text-xs text-slate-600">Use at least 8 characters.</span>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
