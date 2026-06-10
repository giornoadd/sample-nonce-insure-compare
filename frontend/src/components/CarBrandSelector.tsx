'use client';

import React from 'react';

interface CarBrandSelectorProps {
  value: string;
  onChange: (brand: string) => void;
}

const brands = [
  { name: 'Toyota', emoji: '🚗' },
  { name: 'Honda', emoji: '🏎️' },
  { name: 'Nissan', emoji: '🚙' },
  { name: 'Mazda', emoji: '🏁' },
  { name: 'Mitsubishi', emoji: '⛰️' },
  { name: 'Isuzu', emoji: '🛻' },
  { name: 'Suzuki', emoji: '🔧' },
  { name: 'BMW', emoji: '🇩🇪' },
  { name: 'Mercedes-Benz', emoji: '⭐' },
  { name: 'Ford', emoji: '🇺🇸' },
  { name: 'MG', emoji: '🇬🇧' },
  { name: 'Hyundai', emoji: '🇰🇷' },
];

export default function CarBrandSelector({
  value,
  onChange,
}: CarBrandSelectorProps) {
  return (
    <div className="brand-grid">
      {brands.map((brand) => (
        <div
          key={brand.name}
          className={`brand-card ${value === brand.name ? 'active' : ''}`}
          onClick={() => onChange(brand.name)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onChange(brand.name);
            }
          }}
          aria-label={`Select ${brand.name}`}
          aria-pressed={value === brand.name}
        >
          <span className="brand-logo">{brand.emoji}</span>
          <span className="brand-name">{brand.name}</span>
        </div>
      ))}
    </div>
  );
}
