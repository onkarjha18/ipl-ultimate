import type { Franchise } from '@shared';

interface FranchiseCrestProps {
  franchise: Franchise;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Original geometric shield crest generated from each franchise's colors.
 * Explicitly placeholder artwork — NOT an official IPL team logo.
 */
export function FranchiseCrest({ franchise, size = 'md' }: FranchiseCrestProps) {
  const dimensions =
    size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-20 w-20' : 'h-14 w-14';
  const fontSize = size === 'sm' ? 11 : size === 'lg' ? 14 : 12;

  return (
    <div
      className={`${dimensions} relative flex shrink-0 items-center justify-center`}
      title={`${franchise.name} (Original placeholder emblem)`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-md" aria-hidden="true">
        <defs>
          <linearGradient id={`grad-${franchise.code}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={franchise.primaryColor} />
            <stop offset="100%" stopColor={franchise.secondaryColor} />
          </linearGradient>
        </defs>
        <path
          d="M32 4 L56 13 V33 C56 47 45 56 32 60 C19 56 8 47 8 33 V13 Z"
          fill={`url(#grad-${franchise.code})`}
          stroke={franchise.accentColor}
          strokeWidth="2.5"
        />
        <path
          d="M32 10 L50 17 V32 C50 43 41 50 32 54 C23 50 14 43 14 32 V17 Z"
          fill="rgba(5, 8, 17, 0.35)"
        />
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="Space Grotesk, system-ui, sans-serif"
          fontWeight="700"
          fontSize={fontSize}
          letterSpacing="0.5"
        >
          {franchise.code}
        </text>
      </svg>
    </div>
  );
}
