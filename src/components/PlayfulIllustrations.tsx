import React, { useState } from 'react';
import type { SchoolClassName } from '../types/school';

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackColor = 'from-sky-100 via-amber-50 to-orange-100',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackColor?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br ${fallbackColor} text-slate-700 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <StudyPointSunMark className="w-14 h-14 mb-2" />
        <span className="text-sm font-semibold text-center text-slate-800">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function StudyPointSunMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" fill="#E0F2FE" />
      <circle cx="32" cy="28" r="11" fill="#FBBF24" />
      <path
        d="M32 10V14M32 42V46M14 28H18M46 28H50M19.3 15.3L22.1 18.1M41.9 37.9L44.7 40.7M44.7 15.3L41.9 18.1M22.1 37.9L19.3 40.7"
        stroke="#F97316"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M16 44C21.5 40 27 40 32 43C37 40 42.5 40 48 44V50C42.5 46.5 37 46.5 32 49.5C27 46.5 21.5 46.5 16 50V44Z"
        fill="#0284C7"
      />
    </svg>
  );
}

export function ClassCartoonIllustration({ classNameType }: { classNameType: SchoolClassName }) {
  switch (classNameType) {
    case 'Play Group':
      return (
        <svg viewBox="0 0 200 120" fill="none" className="w-full h-28" aria-hidden="true">
          <rect width="200" height="120" rx="14" fill="#EFF8FF" />
          <circle cx="164" cy="28" r="14" fill="#FDE68A" />
          <rect x="26" y="64" width="38" height="36" rx="8" fill="#38BDF8" />
          <rect x="70" y="50" width="38" height="50" rx="8" fill="#FBBF24" />
          <rect x="114" y="68" width="38" height="32" rx="8" fill="#FB923C" />
          <circle cx="45" cy="82" r="7" fill="#FFFFFF" fillOpacity="0.85" />
          <path d="M89 65L96 80H82L89 65Z" fill="#FFFFFF" fillOpacity="0.9" />
          <rect x="125" y="77" width="16" height="14" rx="3" fill="#FFFFFF" fillOpacity="0.9" />
          <path d="M20 100H180" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'Nursery':
      return (
        <svg viewBox="0 0 200 120" fill="none" className="w-full h-28" aria-hidden="true">
          <rect width="200" height="120" rx="14" fill="#FFFBEB" />
          <circle cx="38" cy="34" r="16" fill="#FDE047" />
          <path d="M68 88C68 62 90 42 116 42C142 42 164 62 164 88" stroke="#0EA5E9" strokeWidth="10" strokeLinecap="round" />
          <path d="M82 88C82 70 97 56 116 56C135 56 150 70 150 88" stroke="#FBBF24" strokeWidth="10" strokeLinecap="round" />
          <path d="M96 88C96 78 105 70 116 70C127 70 136 78 136 88" stroke="#F97316" strokeWidth="10" strokeLinecap="round" />
          <circle cx="68" cy="90" r="12" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />
          <circle cx="164" cy="90" r="12" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />
        </svg>
      );
    case 'LKG':
      return (
        <svg viewBox="0 0 200 120" fill="none" className="w-full h-28" aria-hidden="true">
          <rect width="200" height="120" rx="14" fill="#FFF7ED" />
          <rect x="40" y="30" width="54" height="62" rx="8" fill="#FFFFFF" stroke="#FB923C" strokeWidth="3" />
          <rect x="106" y="30" width="54" height="62" rx="8" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="3" />
          <text x="58" y="70" fill="#EA580C" fontSize="28" fontWeight="700" fontFamily="Outfit, sans-serif">A</text>
          <text x="122" y="70" fill="#0284C7" fontSize="28" fontWeight="700" fontFamily="Outfit, sans-serif">12</text>
          <circle cx="172" cy="24" r="9" fill="#FBBF24" />
          <circle cx="26" cy="90" r="7" fill="#38BDF8" />
        </svg>
      );
    case 'UKG':
      return (
        <svg viewBox="0 0 200 120" fill="none" className="w-full h-28" aria-hidden="true">
          <rect width="200" height="120" rx="14" fill="#F0FDFA" />
          <path d="M100 22L144 42L100 62L56 42L100 22Z" fill="#0284C7" />
          <path d="M72 52V78C72 86 84 94 100 94C116 94 128 86 128 78V52L100 65L72 52Z" fill="#38BDF8" />
          <path d="M144 42V72" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="144" cy="76" r="5" fill="#F97316" />
          <circle cx="42" cy="36" r="8" fill="#FDE047" />
          <circle cx="164" cy="88" r="10" fill="#BAE6FD" />
        </svg>
      );
  }
}

export function ActivityCartoonIllustration({ activityId }: { activityId: string }) {
  switch (activityId) {
    case 'drawing':
      return (
        <svg viewBox="0 0 120 90" fill="none" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect width="120" height="90" rx="14" fill="#FFF7ED" />
          <path d="M56 20C36 20 22 34 22 49C22 63 34 72 48 72C53 72 57 69 57 64C57 61 55 59 55 56C55 52 59 50 64 50H72C84 50 96 42 96 31C96 24 78 20 56 20Z" fill="#FFFFFF" stroke="#FB923C" strokeWidth="2.5" />
          <circle cx="42" cy="38" r="5.5" fill="#0EA5E9" />
          <circle cx="58" cy="32" r="5.5" fill="#FBBF24" />
          <circle cx="75" cy="35" r="5.5" fill="#F97316" />
          <circle cx="38" cy="54" r="5.5" fill="#10B981" />
          <path d="M84 54L104 26L108 30L88 58L84 54Z" fill="#0284C7" />
        </svg>
      );
    case 'dancing':
      return (
        <svg viewBox="0 0 120 90" fill="none" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect width="120" height="90" rx="14" fill="#FFFBEB" />
          <path d="M46 62V26L84 18V54" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="38" cy="64" r="10" fill="#F97316" />
          <circle cx="76" cy="56" r="10" fill="#0EA5E9" />
          <path d="M24 34L30 28M94 34L100 28" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'storytelling':
      return (
        <svg viewBox="0 0 120 90" fill="none" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect width="120" height="90" rx="14" fill="#EFF8FF" />
          <path d="M22 26C36 20 50 22 60 28C70 22 84 20 98 26V68C84 62 70 64 60 70C50 64 36 62 22 68V26Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
          <path d="M60 28V70" stroke="#0284C7" strokeWidth="2" />
          <path d="M32 38H50M32 48H48M70 38H88M70 48H86" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          <circle cx="88" cy="20" r="6" fill="#FB923C" />
        </svg>
      );
    case 'indoor':
      return (
        <svg viewBox="0 0 120 90" fill="none" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect width="120" height="90" rx="14" fill="#EEF2FF" />
          <rect x="24" y="24" width="32" height="32" rx="6" fill="#38BDF8" />
          <rect x="64" y="24" width="32" height="32" rx="6" fill="#FBBF24" />
          <rect x="44" y="42" width="32" height="32" rx="6" fill="#FB923C" />
          <circle cx="60" cy="58" r="6" fill="#FFFFFF" />
        </svg>
      );
    case 'outdoor':
      return (
        <svg viewBox="0 0 120 90" fill="none" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect width="120" height="90" rx="14" fill="#ECFDF5" />
          <circle cx="90" cy="24" r="11" fill="#FBBF24" />
          <path d="M18 70C36 56 84 56 102 70V80H18V70Z" fill="#34D399" />
          <path d="M32 66V30H48L72 64" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26 42H46" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 90" fill="none" className="w-24 h-18 shrink-0" aria-hidden="true">
          <rect width="120" height="90" rx="14" fill="#FFF1F2" />
          <circle cx="52" cy="40" r="16" fill="#FDE047" />
          <path d="M44 58H60L57 68H47L44 58Z" fill="#0EA5E9" />
          <circle cx="84" cy="52" r="12" fill="#FB923C" fillOpacity="0.85" />
          <path d="M30 24L34 28M74 22L70 26" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}
