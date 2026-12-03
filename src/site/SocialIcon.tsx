/** The platform marks for the social links, drawn at text size in currentColor. */
export function SocialIcon({ label }: { label: string }) {
  const common = { className: 'social-icon', width: 14, height: 14, viewBox: '0 0 24 24', 'aria-hidden': true } as const;
  switch (label) {
    case 'X':
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.59l5.25 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z"
          />
        </svg>
      );
    case 'LinkedIn':
      return (
        <svg {...common}>
          <path
            fill="currentColor"
            d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"
          />
        </svg>
      );
    case 'Instagram':
      return (
        <svg {...common}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="12" cy="12" r="4.4" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="17.6" cy="6.4" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'Email':
      return (
        <svg {...common}>
          <rect x="2" y="4.5" width="20" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path d="m3 6 9 7 9-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}
