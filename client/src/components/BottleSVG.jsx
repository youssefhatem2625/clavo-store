import React from 'react';

function SingleBottle({ stripColor, brandName }) {
  const label = (brandName || 'CLAVO').slice(0, 8).toUpperCase();
  return (
    <>
      <ellipse cx="38" cy="118" rx="28" ry="5" fill="rgba(0,0,0,0.08)" />
      <rect x="21" y="4" width="34" height="24" rx="4" fill="#141414" />
      <rect
        x="10"
        y="30"
        width="56"
        height="88"
        rx="10"
        fill="#EDE4D2"
        stroke="#d6ccb8"
        strokeWidth="1.5"
      />
      <rect x="16" y="42" width="44" height="62" rx="2" fill="#FAF6F0" />
      <rect x="16" y="42" width="9" height="62" fill={stripColor} />
      <text
        x="42"
        y="70"
        textAnchor="middle"
        fill="#141414"
        fontFamily="Playfair Display, Georgia, serif"
        fontSize="8.5"
        fontWeight="700"
      >
        {label}
      </text>
      <text
        x="42"
        y="79"
        textAnchor="middle"
        fill={stripColor}
        fontSize="3.8"
        fontWeight="700"
      >
        EAU DE PARFUM
      </text>
    </>
  );
}

export default function BottleSVG({ variant = 'noir', brandName = 'CLAVO', className = 'w-full h-full p-2' }) {
  const label = (brandName || 'CLAVO').slice(0, 8).toUpperCase();

  if (variant === 'duo') {
    return (
      <svg viewBox="0 0 180 140" className={className} aria-hidden="true">
        <g transform="translate(18,10)">
          <SingleBottle stripColor="#141414" brandName={brandName} />
        </g>
        <g transform="translate(88,10)">
          <SingleBottle stripColor="#5C1622" brandName={brandName} />
        </g>
      </svg>
    );
  }

  if (variant === 'bridal') {
    return (
      <svg viewBox="0 0 180 140" className={className} aria-hidden="true">
        <rect
          x="10"
          y="18"
          width="160"
          height="108"
          rx="12"
          fill="#5C1622"
          stroke="#C5A059"
          strokeWidth="3"
        />
        <g transform="translate(22,22) scale(0.88)">
          <SingleBottle stripColor="#141414" brandName={brandName} />
        </g>
        <g transform="translate(90,22) scale(0.88)">
          <SingleBottle stripColor="#5C1622" brandName={brandName} />
        </g>
      </svg>
    );
  }

  if (variant === 'gym' || variant === 'gym-duo') {
    return (
      <svg viewBox="0 0 160 140" className={className} aria-hidden="true">
        {variant === 'gym' ? (
          <>
            <rect x="58" y="14" width="44" height="22" rx="4" fill="#1f2937" />
            <rect x="50" y="38" width="60" height="90" rx="12" fill="#334155" />
            <text x="80" y="88" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="700">
              {label}
            </text>
            <text x="80" y="100" textAnchor="middle" fill="#cbd5e1" fontSize="6">
              SPORT
            </text>
          </>
        ) : (
          <>
            <rect x="26" y="16" width="38" height="20" rx="4" fill="#1f2937" />
            <rect x="20" y="38" width="50" height="86" rx="10" fill="#334155" />
            <text x="45" y="85" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">
              {label}
            </text>
            <rect x="96" y="16" width="38" height="20" rx="4" fill="#1f2937" />
            <rect x="90" y="38" width="50" height="86" rx="10" fill="#0f172a" />
            <text x="115" y="85" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">
              {label}
            </text>
          </>
        )}
      </svg>
    );
  }

  const stripColor = variant === 'burgundy' ? '#5C1622' : '#141414';
  return (
    <svg viewBox="0 0 120 140" className={className} aria-hidden="true">
      <g transform="translate(22,8)">
        <SingleBottle stripColor={stripColor} brandName={brandName} />
      </g>
    </svg>
  );
}
