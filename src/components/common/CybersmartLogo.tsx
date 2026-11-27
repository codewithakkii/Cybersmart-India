import React from 'react';

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export const CybersmartLogo: React.FC<LogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M16 2.5L4.5 7.2V15.4C4.5 22.3 9.4 27.9 16 29.8C22.6 27.9 27.5 22.3 27.5 15.4V7.2L16 2.5Z"
          className="fill-[#0F172A] dark:fill-[#111C2D] stroke-[#059669] dark:stroke-[#00E69C]"
          strokeWidth="2"
        />
        <path
          d="M11 14.5L14.5 18L21.5 11"
          className="stroke-[#059669] dark:stroke-[#00E69C]"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="23" r="1.5" className="fill-[#0284C7] dark:fill-[#38BDF8]" />
      </svg>
      {!compact && (
        <span className="font-bold tracking-tight text-base text-[#0F172A] dark:text-[#E2E8F0]">
          Cybersmart <span className="text-[#059669] dark:text-[#00E69C]">India</span>
        </span>
      )}
    </span>
  );
};
