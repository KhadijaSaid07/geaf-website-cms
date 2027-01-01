import React from 'react';
import logoImg from '../../assets/logo.png';

export default function BrandLogo({ size = 'md', showText = true, dark = false, className = '' }) {
  const sizes = {
    sm: 'h-9 w-9',
    md: 'h-11 w-11',
    lg: 'h-16 w-16',
    xl: 'h-20 w-20',
  };

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <img
        src={logoImg}
        alt="Green Energy Access Foundation (GEAF) Official Logo"
        className={`${sizes[size] || sizes.md} shrink-0 rounded-full bg-white object-contain p-0.5 shadow-sm ring-1 ring-forest-900/10`}
      />
      {showText && (
        <div className="leading-tight">
          <span
            className={`block font-display text-sm font-extrabold tracking-tight sm:text-base ${
              dark ? 'text-white' : 'text-forest-950'
            }`}
          >
            GEAF
          </span>
          <span
            className={`block text-[11px] font-medium ${
              dark ? 'text-forest-200' : 'text-forest-700'
            }`}
          >
            Green Energy Access Foundation
          </span>
        </div>
      )}
    </div>
  );
}
