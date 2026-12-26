// src/components/FolioCover.tsx — gambar sampul portofolio dengan urutan cadangan:
// 1) header postingan (imageUrl) → 2) logo perusahaan klien (dari Pengalaman) → 3) logo Hikimori.
import React from 'react';
import { useContent } from '../content/ContentContext';
import { cld } from './ui';
import { LOGO_FULL } from './LogoMark';
import type { PortfolioItem } from '../hooks/usePortfolio';
import { companyLogo } from '../content/derive';

const FolioCover: React.FC<{ item: PortfolioItem; className: string; width?: number; alt?: string }> = ({ item, className, width = 640, alt = '' }) => {
  const { content } = useContent();
  if (item.imageUrl) return <img className={className} src={cld(item.imageUrl, width)} alt={alt} loading="lazy" decoding="async" />;
  const logo = companyLogo(item.client, content.experience);
  return (
    <div className={`${className} folio-logo ${logo ? '' : 'hk'}`}>
      <img src={logo ? cld(logo, 320) : LOGO_FULL(120)} alt={alt} loading="lazy" decoding="async" />
    </div>
  );
};

export default FolioCover;
