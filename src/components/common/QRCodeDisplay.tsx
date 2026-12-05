import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodeDisplayProps {
  text?: string;
  value?: string;
  data?: string;
  label?: string;
  size?: number;
  className?: string;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  text,
  value,
  data,
  label,
  size = 120,
  className = ''
}) => {
  const content = text || value || data || '';
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    if (!content) return;
    QRCode.toDataURL(content, {
      width: size,
      margin: 1,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    })
      .then(url => setDataUrl(url))
      .catch(err => console.error('QR code generation error:', err));
  }, [content, size]);

  if (!dataUrl) {
    return (
      <div
        className={`bg-slate-100 animate-pulse rounded border border-slate-200 flex items-center justify-center text-xs text-slate-400 ${className}`}
        style={{ width: size, height: size }}
      >
        Generating QR...
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <img
        src={dataUrl}
        alt={`QR Code: ${content}`}
        width={size}
        height={size}
        className={`rounded shadow-xs border border-slate-200 bg-white p-1 ${className}`}
        referrerPolicy="no-referrer"
      />
      {label && <span className="text-[10px] text-slate-500 font-mono text-center">{label}</span>}
    </div>
  );
};
