import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  colorDark?: string;
  colorLight?: string;
  className?: string;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  value,
  size = 200,
  colorDark = '#070709',
  colorLight = '#FFFFFF',
  className = '',
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let isMounted = true;
    QRCode.toDataURL(value, {
      width: size * 2, // High resolution for Retina displays & printing
      margin: 1,
      color: {
        dark: colorDark,
        light: colorLight,
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (isMounted) setDataUrl(url);
      })
      .catch((err) => {
        console.error('Erreur génération QR Code:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [value, size, colorDark, colorLight]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`bg-white/10 rounded-xl flex items-center justify-center animate-pulse ${className}`}
      >
        <span className="text-xs text-gray-400">Génération du QR Code...</span>
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt="QR Code Carte Digitale"
      style={{ width: size, height: size }}
      className={`rounded-xl shadow-md ${className}`}
    />
  );
};
