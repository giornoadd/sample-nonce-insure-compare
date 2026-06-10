'use client';

import React from 'react';

interface InsuranceTierSelectorProps {
  value: string;
  onChange: (tier: string) => void;
}

const tiers = [
  { value: 'type-1', label: '1', plus: false },
  { value: 'type-2-plus', label: '2', plus: true },
  { value: 'type-2', label: '2', plus: false },
  { value: 'type-3-plus', label: '3', plus: true },
  { value: 'type-3', label: '3', plus: false },
];

export default function InsuranceTierSelector({
  value,
  onChange,
}: InsuranceTierSelectorProps) {
  return (
    <div>
      <div className="tier-selector">
        {tiers.map((tier) => (
          <button
            key={tier.value}
            type="button"
            className={`tier-btn ${value === tier.value ? 'active' : ''}`}
            onClick={() => onChange(tier.value)}
            aria-label={`Insurance tier ${tier.label}${tier.plus ? ' plus' : ''}`}
          >
            {tier.label}
            {tier.plus && <span className="plus">+</span>}
          </button>
        ))}
      </div>
      <div className="tier-label">
        Selected:{' '}
        <strong style={{ color: 'var(--primary-light)' }}>
          {value === 'type-1' && 'ชั้น 1 — Full Coverage'}
          {value === 'type-2-plus' && 'ชั้น 2+ — Extended'}
          {value === 'type-2' && 'ชั้น 2 — Standard'}
          {value === 'type-3-plus' && 'ชั้น 3+ — Basic Plus'}
          {value === 'type-3' && 'ชั้น 3 — Basic'}
        </strong>
      </div>
    </div>
  );
}
