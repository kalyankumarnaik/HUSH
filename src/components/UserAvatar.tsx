"use client";

import React from "react";

interface UserAvatarProps {
  name: string;
  initials: string;
  color: string;
  image?: string;
  sizeClass?: string;
  textClass?: string;
}

export function UserAvatar({
  name,
  initials,
  color,
  image,
  sizeClass = "h-10 w-10",
  textClass = "text-[13px]",
}: UserAvatarProps) {
  if (image) {
    return (
      <img
        src={image}
        alt={name}
        className={`${sizeClass} shrink-0 rounded-full object-cover ring-1 ring-black/10`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${textClass}`}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  );
}
