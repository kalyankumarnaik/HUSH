"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Cake,
  Camera,
  Check,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useHush } from "@/context/HushContext";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { processDeviceImageFile } from "@/lib/imageUtils";

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

const AVATAR_COLORS = [
  "#2563EB",
  "#0284C7",
  "#1D4ED8",
  "#4F46E5",
  "#0EA5E9",
  "#334155",
];

export function ProfileModal({ open, onClose }: ProfileModalProps) {
  const { sessionUser, updateProfile, logout } = useHush();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEscapeKey(open, onClose);

  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [birthday, setBirthday] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [occupation, setOccupation] = useState("");
  const [bio, setBio] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [avatarColor, setAvatarColor] = useState("#2563EB");
  const [avatarImage, setAvatarImage] = useState<string | undefined>(undefined);

  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (sessionUser && open) {
      setName(sessionUser.name);
      setHandle(sessionUser.handle.replace(/^@/, ""));
      setPhone(sessionUser.phone ?? "");
      setLocation(sessionUser.location ?? "");
      setBirthday(sessionUser.birthday ?? "");
      setPronouns(sessionUser.pronouns ?? "");
      setOccupation(sessionUser.occupation ?? "");
      setBio(sessionUser.bio ?? "");
      setStatusMessage(sessionUser.statusMessage ?? "");
      setAvatarColor(sessionUser.avatarColor);
      setAvatarImage(sessionUser.avatarImage);
      setShowPasswordSection(false);
      setCurrentPassword("");
      setNewPassword("");
      setError(null);
      setSavedNotice(false);
    }
  }, [sessionUser, open]);

  if (!sessionUser) return null;

  const previewInitials = (() => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return sessionUser.avatarInitials;
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  })();

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processDeviceImageFile(file, 256, 0.85);
      setAvatarImage(dataUrl);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load photo.");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(false);
    setSaving(true);

    const res = await updateProfile({
      name,
      handle,
      phone,
      location,
      birthday,
      pronouns,
      occupation,
      bio,
      statusMessage,
      avatarColor,
      avatarImage: avatarImage ?? "",
      ...(showPasswordSection && newPassword
        ? { currentPassword, newPassword }
        : {}),
    });

    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }

    setSavedNotice(true);
    setCurrentPassword("");
    setNewPassword("");
    setShowPasswordSection(false);
  };

  const handleLogout = async () => {
    onClose();
    await logout();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <User className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-[15.5px] font-semibold text-slate-900">
                    My Profile & Personal Details
                  </h2>
                  <p className="text-[12px] text-slate-500">
                    Customize your profile photo, personal info, and account security
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
            >
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] font-medium text-rose-700">
                  {error}
                </div>
              )}

              {savedNotice && (
                <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-[12.5px] font-medium text-blue-700">
                  <Check className="h-4 w-4" />
                  <span>Profile saved to your account.</span>
                </div>
              )}

              {/* Avatar Photo & Color Picker */}
              <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-3.5">
                {avatarImage ? (
                  <img
                    src={avatarImage}
                    alt={name}
                    className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-blue-500/30"
                  />
                ) : (
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white shadow-sm"
                    style={{ backgroundColor: avatarColor }}
                  >
                    {previewInitials}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-slate-900">
                    {name} {pronouns && <span className="font-normal text-slate-500">({pronouns})</span>}
                  </p>
                  <p className="text-[12px] text-slate-500">@{handle}</p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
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
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[11.5px] font-medium text-blue-700 hover:bg-blue-50"
                    >
                      <Camera className="h-3 w-3" />
                      Change Photo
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

              {/* Identity Fields */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-700">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-700">
                    Username
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-slate-400">
                      @
                    </span>
                    <input
                      type="text"
                      required
                      value={handle}
                      onChange={(e) => setHandle(e.target.value.replace(/^@+/, ""))}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-7 pr-3 text-[13px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-slate-700">
                  About / Status Message
                </label>
                <input
                  type="text"
                  value={statusMessage}
                  onChange={(e) => setStatusMessage(e.target.value)}
                  placeholder="What's on your mind?"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Personal Details Grid */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[12px] font-medium text-slate-700">
                    <Mail className="h-3 w-3 text-slate-400" />
                    Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={sessionUser.email}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 text-[13px] text-slate-500"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[12px] font-medium text-slate-700">
                    <Phone className="h-3 w-3 text-slate-400" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 0192"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[12px] font-medium text-slate-700">
                    <MapPin className="h-3 w-3 text-slate-400" />
                    Location / City
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="San Francisco, CA"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[12px] font-medium text-slate-700">
                    <Cake className="h-3 w-3 text-slate-400" />
                    Birthday
                  </label>
                  <input
                    type="date"
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-slate-700">
                    Pronouns
                  </label>
                  <input
                    type="text"
                    value={pronouns}
                    onChange={(e) => setPronouns(e.target.value)}
                    placeholder="he/him, she/her, they/them"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[12px] font-medium text-slate-700">
                    <Briefcase className="h-3 w-3 text-slate-400" />
                    Occupation / Role
                  </label>
                  <input
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="Product Lead"
                    className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-[13px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-slate-700">
                  Bio
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share a little about yourself..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[13px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Public Key Fingerprint */}
              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-blue-900">
                    <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                    Identity Key Fingerprint
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Joined {new Date(sessionUser.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[12.5px] tracking-wider text-blue-950">
                  {sessionUser.publicKeyFingerprint}
                </p>
              </div>

              {/* Password Change Toggle */}
              <div className="rounded-xl border border-slate-200 p-3">
                <button
                  type="button"
                  onClick={() => setShowPasswordSection((v) => !v)}
                  className="flex w-full items-center justify-between text-[12.5px] font-semibold text-slate-700"
                >
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                    Change Password
                  </span>
                  <span className="text-[11.5px] text-blue-600">
                    {showPasswordSection ? "Cancel" : "Update"}
                  </span>
                </button>

                {showPasswordSection && (
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current password"
                      className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                    <input
                      type="password"
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (8+ chars)"
                      className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[12.5px] text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-[12.5px] font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12.5px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Profile"}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
