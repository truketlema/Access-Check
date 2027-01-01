interface AccessCheckLogoProps {
  size?: number;
  className?: string;
}

export function AccessCheckLogo({ size = 32, className = '' }: AccessCheckLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id="ac-gold-stroke" x1="4" y1="3" x2="32" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF1BE" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#A67E1E" />
        </linearGradient>
        <linearGradient id="ac-bg" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1A11" />
          <stop offset="100%" stopColor="#0C0B08" />
        </linearGradient>
      </defs>
      <rect
        x="1.25"
        y="1.25"
        width="33.5"
        height="33.5"
        rx="9"
        fill="url(#ac-bg)"
        stroke="url(#ac-gold-stroke)"
        strokeWidth="1.5"
      />
      <path
        d="M27.2 15.2A9.8 9.8 0 1 1 23.6 10.2"
        stroke="url(#ac-gold-stroke)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M13.6 18.6L16.9 21.9L26.2 12.1"
        stroke="#FFF1BE"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
