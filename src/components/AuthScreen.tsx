"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useHush } from "@/context/HushContext";
import { processDeviceImageFile } from "@/lib/imageUtils";

const AVATAR_COLORS = [
  "#2563EB",
  "#0284C7",
  "#1D4ED8",
  "#4F46E5",
  "#0EA5E9",
  "#334155",
];

function suggestHandle(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 18);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "HU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AuthScreen() {
  const { login, register, loginDemo } = useHush();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sign-in fields
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Registration fields + personal details
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [handleTouched, setHandleTouched] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [birthday, setBirthday] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [occupation, setOccupation] = useState("");
  const [bio, setBio] = useState("");
  const [statusMessage, setStatusMessage] = useState("Speak freely. Stay focused.");
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [avatarImage, setAvatarImage] = useState<string | undefined>(undefined);
  const [regPassword, setRegPassword] = useState("");

  const handleNameChange = (value: string) => {
    setName(value);
    if (!handleTouched) {
      setHandle(suggestHandle(value));
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processDeviceImageFile(file, 256, 0.85);
      setAvatarImage(dataUrl);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load image.");
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await login(identifier, loginPassword);
    setBusy(false);
    if (res.error) setError(res.error);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = await register({
      name,
      handle,
      email,
      phone,
      location,
      birthday,
      pronouns,
      occupation,
      bio,
      password: regPassword,
      avatarColor,
      avatarImage,
      statusMessage,
    });
    setBusy(false);
    if (res.error) setError(res.error);
  };

  const handleDemo = async () => {
    setError(null);
    setBusy(true);
    const res = await loginDemo();
    setBusy(false);
    if (res.error) setError(res.error);
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F0F5FF] px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-xl"
      >
        {/* Brand Header with Custom Logo */}
        <div className="border-b border-blue-100 bg-white px-6 pb-5 pt-5 text-center">
          <div className="mx-auto mb-4 overflow-hidden rounded-2xl border border-blue-900/20 bg-[#0A1120] shadow-md">
            <img
              src="/hush-banner.png"
              alt="Hush — Speak freely. Stay focused."
              className="mx-auto h-28 w-full object-contain px-4 py-2"
            />
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-blue-50 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
              }}
              className={`rounded-xl py-2 text-[13px] font-semibold transition-all ${
                mode === "signin"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-600 hover:text-blue-700"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`rounded-xl py-2 text-[13px] font-semibold transition-all ${
                mode === "register"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-600 hover:text-blue-700"
              }`}
            >
              Create Account
            </button>
          </div>
        </div>

        <div className="max-h-[74vh] overflow-y-auto p-6">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] font-medium text-rose-700">
              {error}
            </div>
          )}

          {mode === "signin" ? (
            <form onSubmit={handleSignIn} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-slate-700">
                  Email or @handle
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or @handle"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-10 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-[13.5px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <span>{busy ? "Signing in..." : "Sign In"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="relative my-4 flex items-center">
                <div className="flex-1 border-t border-slate-200" />
                <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  or
                </span>
                <div className="flex-1 border-t border-slate-200" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleDemo}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 text-[13px] font-semibold text-blue-700 transition-colors hover:bg-blue-100/70 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                <span>Continue with Demo Account (Kalyan)</span>
              </button>

              <p className="pt-1 text-center text-[11.5px] text-slate-400">
                Demo login:{" "}
                <code className="font-mono text-slate-600">kalyan@hush.app</code> /{" "}
                <code className="font-mono text-slate-600">hushdemo123</code>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              {/* Avatar Photo Upload + Color Picker */}
              <div className="flex items-center gap-3.5 rounded-2xl border border-blue-100 bg-blue-50/50 p-3">
                {avatarImage ? (
                  <img
                    src={avatarImage}
                    alt="Profile preview"
                    className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-blue-500/30"
                  />
                ) : (
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-base font-bold text-white shadow-sm"
                    style={{ backgroundColor: avatarColor }}
                  >
                    {getInitials(name)}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[12px] font-medium text-blue-700 hover:bg-blue-50"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Upload Photo
                    </button>
                    {avatarImage && (
                      <button
                        type="button"
                        onClick={() => setAvatarImage(undefined)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    {AVATAR_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setAvatarColor(color)}
                        className={`h-5 w-5 rounded-full transition-transform ${
                          avatarColor === color
                            ? "scale-110 ring-2 ring-blue-600 ring-offset-1"
                            : "opacity-80 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Core Credentials */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-700">
                    Username *
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-slate-400">
                      @
                    </span>
                    <input
                      type="text"
                      required
                      value={handle}
                      onChange={(e) => {
                        setHandleTouched(true);
                        setHandle(e.target.value.replace(/^@+/, ""));
                      }}
                      placeholder="aarav_mehta"
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-7 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-700">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav@domain.com"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-700">
                    Password * <span className="text-slate-400">(8+ chars)</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={8}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create password"
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-9 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Personal Details Section */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                <p className="mb-2.5 text-[11.5px] font-semibold uppercase tracking-wide text-blue-700">
                  Personal Details
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium text-slate-600">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 555 0140"
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium text-slate-600">
                      City / Location
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Seattle, WA"
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium text-slate-600">
                      Birthday
                    </label>
                    <input
                      type="date"
                      value={birthday}
                      onChange={(e) => setBirthday(e.target.value)}
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] text-slate-900 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium text-slate-600">
                      Pronouns
                    </label>
                    <input
                      type="text"
                      value={pronouns}
                      onChange={(e) => setPronouns(e.target.value)}
                      placeholder="he/him, she/her, they/them"
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium text-slate-600">
                      Role / Occupation
                    </label>
                    <input
                      type="text"
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      placeholder="Designer, Student, Engineer..."
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11.5px] font-medium text-slate-600">
                      Status Message
                    </label>
                    <input
                      type="text"
                      value={statusMessage}
                      onChange={(e) => setStatusMessage(e.target.value)}
                      placeholder="Speak freely. Stay focused."
                      className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-2.5">
                  <label className="mb-1 block text-[11.5px] font-medium text-slate-600">
                    Short Bio
                  </label>
                  <textarea
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="A few words about you..."
                    className="w-full resize-none rounded-lg border border-slate-200 bg-white p-2.5 text-[12.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-[13.5px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
              >
                <UserCheck className="h-4 w-4" />
                <span>{busy ? "Creating profile..." : "Create Profile & Join Hush"}</span>
              </button>
            </form>
          )}

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <Lock className="h-3 w-3 text-blue-600" />
            <span>Salted scrypt credentials & signed HttpOnly session</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
