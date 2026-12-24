import React from "react";

interface BytePulseLogoProps {
  className?: string;
  showText?: boolean;
}

export function BytePulseLogo({ className = "", showText = true }: BytePulseLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#101522" stroke="#1E293B" strokeWidth="1.5" />
        <path
          d="M5 16H9.5L12.5 9L16.5 23L20.5 13L23 16H27"
          stroke="#3B82F6"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="27" cy="16" r="1.8" fill="#8B5CF6" />
      </svg>
      {showText && (
        <span className="text-base font-semibold tracking-wider text-slate-900 dark:text-white">
          BYTE<span className="text-bp-blue">PULSE</span>
        </span>
      )}
    </div>
  );
}
