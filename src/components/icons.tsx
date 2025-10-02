import type { SVGProps } from 'react';

export function BotC21VenezuelaLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <defs>
        <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(var(--accent))" />
        </linearGradient>
      </defs>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zM8.5 8a1.5 1.5 0 00-1.5 1.5v5A1.5 1.5 0 008.5 16h2a1.5 1.5 0 001.5-1.5v-1.25a.75.75 0 011.5 0V16a1.5 1.5 0 003 0v-5a1.5 1.5 0 00-1.5-1.5h-5A1.5 1.5 0 008.5 8zm3.5 4.25a.75.75 0 010-1.5h2a.75.75 0 010 1.5h-2z"
        fill="url(#logo-gradient)"
      />
    </svg>
  );
}
