"use client";

import { useState } from "react";

type RepresentativePhotoProps = {
  name: string;
  photoUrl?: string | null;
  className?: string;
};

function getInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);

  if (words.length === 1) {
    return Array.from(words[0]).slice(0, 2).join("").toUpperCase();
  }

  return words.slice(0, 2).map((word) => Array.from(word)[0]).join("").toUpperCase();
}

export default function RepresentativePhoto({ name, photoUrl, className = "" }: RepresentativePhotoProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const normalizedPhotoUrl = photoUrl?.trim();
  const usablePhotoUrl = normalizedPhotoUrl && normalizedPhotoUrl.toLowerCase() !== "null"
    ? normalizedPhotoUrl
    : null;
  const initials = getInitials(name) || "MP";

  if (!usablePhotoUrl || imageFailed) {
    return <div className={`${className} representative-avatar`} role="img" aria-label={`Initials avatar for ${name}`}>{initials}</div>;
  }

  return (
    <img
      className={`${className} representative-photo`}
      src={usablePhotoUrl}
      alt={`Photo of ${name}`}
      onError={() => setImageFailed(true)}
    />
  );
}
