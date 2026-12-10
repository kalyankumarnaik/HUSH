"use client";

import React, { useEffect, useState } from "react";

interface UserAvatarProps {
  name: string;
  initials: string;
  color: string;
  image?: string;
  online?: boolean;
  sizeClass?: string;
  textClass?: string;
}

export function UserAvatar({
  name,
  initials,
  color,
  image,
  online,
  sizeClass = "h-10 w-10",
  textClass = "text-[13px]",
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [image]);

  return (
    <div className={`relative inline-flex shrink-0 ${sizeClass}`}>
      {image && !imgFailed ? (
        <img
          src={image}
          alt={name}
          onError={() => setImgFailed(true)}
          className="h-full w-full rounded-full object-cover ring-1 ring-black/10"
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center rounded-full font-semibold text-white ${textClass}`}
          style={{ backgroundColor: color }}
        >
          {initials}
        </div>
      )}

      {online && (
        <span
          aria-label="Online"
          className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-500"
        />
      )}
    </div>
  );
}
