import React from 'react';

// Official Blue Verification Badge (#1D9BF0)
export const VerifiedBlueTick: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`inline-block flex-shrink-0 align-middle ${className}`}
    >
      <title>Compte Officiel Vérifié</title>
      {/* 12-pointed rounded scalloped badge in official #1D9BF0 */}
      <path
        d="M12 2C13.2 2 14.1 2.8 14.7 3.5C15.4 3.4 16.5 3.5 17.3 4.2C18.1 4.9 18.2 6 18.2 6.8C19 7.3 19.8 8.1 19.9 9.3C20 10.5 19.4 11.4 19 12C19.4 12.6 20 13.5 19.9 14.7C19.8 15.9 19 16.7 18.2 17.2C18.2 18 18.1 19.1 17.3 19.8C16.5 20.5 15.4 20.6 14.7 20.5C14.1 21.2 13.2 22 12 22C10.8 22 9.9 21.2 9.3 20.5C8.6 20.6 7.5 20.5 6.7 19.8C5.9 19.1 5.8 18 5.8 17.2C5 16.7 4.2 15.9 4.1 14.7C4 13.5 4.6 12.6 5 12C4.6 11.4 4 10.5 4.1 9.3C4.2 8.1 5 7.3 5.8 6.8C5.8 6 5.9 4.9 6.7 4.2C7.5 3.5 8.6 3.4 9.3 3.5C9.9 2.8 10.8 2 12 2Z"
        fill="#1D9BF0"
      />
      {/* Crisp White Checkmark */}
      <path
        d="M9.2 12.3L11.1 14.2L15.3 9.8"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

// Official WhatsApp Logo
export const WhatsAppLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <circle cx="12" cy="12" r="11" fill="#25D366" />
      <path
        d="M17.5 14.3C17.2 14.1 15.8 13.4 15.5 13.3C15.3 13.2 15.1 13.2 14.9 13.5C14.7 13.8 14.2 14.4 14 14.6C13.8 14.8 13.7 14.8 13.4 14.7C13.1 14.5 12.2 14.2 11.1 13.2C10.2 12.4 9.6 11.4 9.4 11.1C9.2 10.8 9.4 10.7 9.5 10.5C9.6 10.4 9.8 10.2 9.9 10C10 9.8 10.1 9.7 10.2 9.5C10.3 9.3 10.2 9.1 10.1 9C10 8.9 9.5 7.6 9.3 7C9.1 6.4 8.9 6.5 8.7 6.5C8.5 6.5 8.3 6.5 8.1 6.5C7.9 6.5 7.6 6.6 7.3 6.9C7 7.2 6.3 7.8 6.3 9.1C6.3 10.4 7.2 11.7 7.4 11.9C7.6 12.1 9.2 14.6 11.7 15.7C12.3 16 12.8 16.1 13.1 16.2C13.7 16.4 14.3 16.4 14.7 16.3C15.2 16.2 16.3 15.6 16.5 15C16.7 14.4 16.7 13.9 16.7 13.8C16.6 13.6 16.4 13.5 16.1 13.4"
        fill="#FFFFFF"
      />
    </svg>
  );
};

// Official Instagram Logo
export const InstagramLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <defs>
        <radialGradient id="ig-grad" cx="20%" cy="110%" r="130%">
          <stop offset="0%" stopColor="#FFDC80" />
          <stop offset="25%" stopColor="#FCAF45" />
          <stop offset="50%" stopColor="#F77737" />
          <stop offset="75%" stopColor="#F56040" />
          <stop offset="85%" stopColor="#FD1D1D" />
          <stop offset="95%" stopColor="#E1306C" />
          <stop offset="100%" stopColor="#833AB4" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
      <rect x="5.5" y="5.5" width="13" height="13" rx="4" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.2" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="15.8" cy="8.2" r="1" fill="#FFFFFF" />
    </svg>
  );
};

// Official Facebook Logo
export const FacebookLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <circle cx="12" cy="12" r="11" fill="#1877F2" />
      <path
        d="M13.4 18V12.4H15.3L15.6 10.2H13.4V8.8C13.4 8.2 13.6 7.7 14.5 7.7H15.7V5.7C15.5 5.7 14.7 5.6 13.8 5.6C11.9 5.6 10.6 6.8 10.6 9V10.2H8.7V12.4H10.6V18H13.4Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

// Official TikTok Logo
export const TikTokLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <rect width="24" height="24" rx="6" fill="#010101" />
      <path
        d="M16.5 8.2C15.5 8.1 14.6 7.4 14.3 6.4H12V14.6C11.9 15.9 10.8 16.9 9.5 16.8C8.2 16.7 7.2 15.6 7.3 14.3C7.4 13.1 8.4 12.1 9.7 12.1C10.1 12.1 10.5 12.2 10.8 12.4V10C10.4 9.9 10 9.9 9.6 9.9C7.1 9.9 5.1 11.9 5.1 14.4C5.1 16.9 7.1 18.9 9.6 18.9C12 18.9 14 17 14.1 14.6V10.1C15.2 10.9 16.5 11.3 17.8 11.3V9.1C17.3 9.1 16.9 8.7 16.5 8.2Z"
        fill="#25F4EE"
      />
      <path
        d="M16.2 7.9C15.2 7.8 14.3 7.1 14 6.1H11.7V14.3C11.6 15.6 10.5 16.6 9.2 16.5C7.9 16.4 6.9 15.3 7 14C7.1 12.8 8.1 11.8 9.4 11.8C9.8 11.8 10.2 11.9 10.5 12.1V9.7C10.1 9.6 9.7 9.6 9.3 9.6C6.8 9.6 4.8 11.6 4.8 14.1C4.8 16.6 6.8 18.6 9.3 18.6C11.7 18.6 13.7 16.7 13.8 14.3V9.8C14.9 10.6 16.2 11 17.5 11V8.8C17 8.8 16.6 8.4 16.2 7.9Z"
        fill="#FE2C55"
      />
      <path
        d="M16.3 8C15.3 7.9 14.4 7.2 14.1 6.2H11.8V14.4C11.7 15.7 10.6 16.7 9.3 16.6C8 16.5 7 15.4 7.1 14.1C7.2 12.9 8.2 11.9 9.5 11.9C9.9 11.9 10.3 12 10.6 12.2V9.8C10.2 9.7 9.8 9.7 9.4 9.7C6.9 9.7 4.9 11.7 4.9 14.2C4.9 16.7 6.9 18.7 9.4 18.7C11.8 18.7 13.8 16.8 13.9 14.4V9.9C15 10.7 16.3 11.1 17.6 11.1V8.9C17.1 8.9 16.7 8.5 16.3 8Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

// Official YouTube Logo
export const YouTubeLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <rect width="24" height="24" rx="6" fill="#FF0000" />
      <path d="M10 8.5L15.5 12L10 15.5V8.5Z" fill="#FFFFFF" />
    </svg>
  );
};

// Golden Web Globe Logo for external sites / links
export const GoldenWebGlobe: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#D4AF37"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
};

// Mobile Money Badges
export const WaveLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 22,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <circle cx="12" cy="12" r="11" fill="#1DA1F2" />
      <path
        d="M7 13C8.5 10.5 10.5 9 12 9C13.5 9 15.5 10.5 17 13M8 15.5C9 14 10.5 13 12 13C13.5 13 15 14 16 15.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const MTNMoMoLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 22,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <circle cx="12" cy="12" r="11" fill="#FFCC00" />
      <path
        d="M6.5 15V9H8.5L10 12.5L11.5 9H13.5V15H12V11.5L10.5 14.5H9.5L8 11.5V15H6.5ZM14.5 15V9H16.5L18 12.5L19.5 9H21.5V15H20V11.5L18.5 14.5H17.5L16 11.5V15H14.5Z"
        fill="#000000"
      />
    </svg>
  );
};
