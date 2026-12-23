// src/components/AmbientParallax.tsx — Lapisan latar: orb cahaya + ornamen shape minimalis (Material), parallax saat scroll
import React from 'react';

/* Bentuk ornamen; warna dari kelas a1/a2/a3 (token aksen di index.css), posisi & kedalaman dari kelas .orn-N */
const SHAPES: Record<string, React.ReactNode> = {
  ring: <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="9" />,
  // "Cookie" 8 lekuk khas Material You
  cookie: <path fill="currentColor" d="M50 4c9 0 12 9 20 12s17 0 23 7-1 15 1 23 8 12 3 20-13 6-19 12-4 15-13 18-13-5-21-5-13 7-21 4-7-13-13-19-15-5-18-14 5-13 5-21S-1 31 3 23s13-6 21-9S41 4 50 4z" transform="translate(4 3) scale(.92)" />,
  square: <rect x="14" y="14" width="72" height="72" rx="22" fill="none" stroke="currentColor" strokeWidth="8" />,
  plus: <path d="M50 18v64M18 50h64" stroke="currentColor" strokeWidth="14" strokeLinecap="round" />,
  wave: <path d="M4 50q11.5-26 23 0t23 0 23 0 23 0" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />,
  dots: <>{[14, 38, 62, 86].flatMap(x => [14, 38, 62, 86].map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill="currentColor" />))}</>,
  half: <path d="M8 62a42 42 0 0 1 84 0z" fill="currentColor" />,
};

const Shape: React.FC<{ name: keyof typeof SHAPES; className: string }> = ({ name, className }) => (
  <svg viewBox="0 0 100 100" className={`orn ${className}`}>{SHAPES[name]}</svg>
);

export const AmbientParallax: React.FC = () => {
  return (
    <div className="ambient-parallax no-print" aria-hidden="true">
      <div className="ambient-orb orb-1" />
      <div className="ambient-orb orb-2" />
      <div className="ambient-orb orb-3" />
      <Shape name="cookie" className="orn-1 a3" />
      <Shape name="ring" className="orn-2 a1" />
      <Shape name="dots" className="orn-3 a2" />
      <Shape name="square" className="orn-4 a2" />
      <Shape name="wave" className="orn-5 a1" />
      <Shape name="plus" className="orn-6 a3" />
    </div>
  );
};

/** Gugus shape kecil di belakang judul halaman. */
export const HeroShapes: React.FC = () => (
  <div className="hero-shapes no-print" aria-hidden="true">
    <Shape name="half" className="hs-1 a2" />
    <Shape name="cookie" className="hs-2 a1" />
    <Shape name="ring" className="hs-3 a3" />
    <Shape name="dots" className="hs-4 a1" />
  </div>
);

export default AmbientParallax;
