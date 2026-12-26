// src/components/AmbientParallax.tsx — Lapisan latar: orb cahaya lembut, parallax saat scroll
import React from 'react';

export const AmbientParallax: React.FC = () => (
  <div className="ambient-parallax no-print" aria-hidden="true">
    <div className="ambient-orb orb-1" />
    <div className="ambient-orb orb-2" />
    <div className="ambient-orb orb-3" />
  </div>
);

export default AmbientParallax;
