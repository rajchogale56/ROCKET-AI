import React from 'react';

export const Logo = ({ className = "w-8 h-8", animated = true }: { className?: string, animated?: boolean }) => (
  <svg 
    viewBox="0 0 100 100" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    className={className}
  >
    <defs>
      <linearGradient id="rocket-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6366F1" /> {/* Indigo-500 */}
        <stop offset="50%" stopColor="#A855F7" /> {/* Purple-500 */}
        <stop offset="100%" stopColor="#EC4899" /> {/* Pink-500 */}
      </linearGradient>
      
      <filter id="logo-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>

      <clipPath id="rocket-clip">
        <path d="M50 10L85 85H15L50 10Z" />
      </clipPath>
    </defs>

    {/* Background Glow */}
    <circle cx="50" cy="55" r="35" fill="url(#rocket-gradient)" fillOpacity="0.15" filter="url(#logo-glow)" />

    {/* Rocket Body - Minimalist Delta Shape */}
    <g filter="url(#logo-glow)">
      <path 
        d="M50 5L82 85C82 85 65 75 50 75C35 75 18 85 18 85L50 5Z" 
        fill="url(#rocket-gradient)"
      >
        {animated && (
          <animate 
            attributeName="d" 
            values="M50 5L82 85C82 85 65 75 50 75C35 75 18 85 18 85L50 5Z;M50 3L84 87C84 87 65 77 50 77C35 77 16 87 16 87L50 3Z;M50 5L82 85C82 85 65 75 50 75C35 75 18 85 18 85L50 5Z" 
            dur="2s" 
            repeatCount="indefinite" 
          />
        )}
      </path>

      {/* Center Detail / Cockpit */}
      <path 
        d="M50 25L58 55H42L50 25Z" 
        fill="white" 
        fillOpacity="0.8"
      />

      {/* Propulsion / Flame Detail */}
      <path 
        d="M40 80L50 95L60 80C55 82 45 82 40 80Z" 
        fill="url(#rocket-gradient)"
      >
        {animated && (
          <animate 
            attributeName="opacity" 
            values="1;0.4;1" 
            dur="0.5s" 
            repeatCount="indefinite" 
          />
        )}
      </path>
    </g>

    {/* Abstract AI Spark / Orbit */}
    <circle cx="50" cy="45" r="40" stroke="white" strokeOpacity="0.1" strokeWidth="0.5" strokeDasharray="4 4">
      {animated && (
        <animateTransform 
          attributeName="transform" 
          type="rotate" 
          from="0 50 50" 
          to="360 50 50" 
          dur="10s" 
          repeatCount="indefinite" 
        />
      )}
    </circle>
  </svg>
);
