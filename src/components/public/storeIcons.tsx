import React from 'react';

type IconProps = React.SVGProps<SVGSVGElement>;

const base = (props: IconProps) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  ...props,
});

export const IconSearch: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

export const IconMenu: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M3 6h18M3 12h18M3 18h18" />
  </svg>
);

export const IconClose: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const IconChevronRight: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const IconChevronDown: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const IconArrowRight: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 5l7 7-7 7" />
  </svg>
);

export const IconArrowLeft: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M19 12H5M11 19l-7-7 7-7" />
  </svg>
);

export const IconFilter: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M4 6h16M7 12h10M10 18h4" />
  </svg>
);

export const IconShirt: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M15 3l4.5 2.5-1.5 4-2-1V21H8V8.5l-2 1-1.5-4L9 3a3 3 0 0 0 6 0Z" />
  </svg>
);

export const IconImage: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-4.5-4.5L6 21" />
  </svg>
);

export const IconInfo: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

export const IconShield: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
  </svg>
);

export const IconFlame: React.FC<IconProps> = (p) => (
  <svg {...{ ...base(p), fill: 'currentColor', stroke: 'none' }}>
    <path d="M12 2c1 3-1 4-2 6-1 1.8-.5 3.4.6 4.3.3-1 1-1.9 1.9-2.3-.3 1.7.4 2.6 1.3 3.4 1 .9 1.7 2 1.7 3.3A5.2 5.2 0 0 1 12 22a5.2 5.2 0 0 1-5.2-5.2c0-2.3 1.4-3.8 2.4-5.2C10.7 9.6 12 7.5 12 2Z" />
  </svg>
);

export const IconTruck: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M14 17V5H2v12M14 9h5l3 3v5h-8" />
    <circle cx="7" cy="18" r="1.6" />
    <circle cx="17" cy="18" r="1.6" />
  </svg>
);

export const IconSparkles: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    <path d="M6.3 6.3 9 9M15 15l2.7 2.7M17.7 6.3 15 9M9 15l-2.7 2.7" />
  </svg>
);

export const IconMessage: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4L3 21l1.1-3.3A8.4 8.4 0 1 1 21 11.5Z" />
  </svg>
);

export const IconUser: React.FC<IconProps> = (p) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20c0-3.6 3.1-5.5 7-5.5s7 1.9 7 5.5" />
  </svg>
);
