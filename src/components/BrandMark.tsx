import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 32, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="16" fill="#D96B43" />
      <circle cx="32" cy="32" r="10" stroke="#FAF8F5" strokeWidth="3" />
      <path
        d="M32 11v7M32 46v7M11 32h7M46 32h7M17.15 17.15l4.95 4.95M41.9 41.9l4.95 4.95M46.85 17.15l-4.95 4.95M22.1 41.9l-4.95 4.95"
        stroke="#FAF8F5"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="3.5" fill="#FAF8F5" />
    </svg>
  );
};
