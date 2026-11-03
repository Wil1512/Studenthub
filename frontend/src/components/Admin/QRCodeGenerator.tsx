import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

export const QRCodeGenerator: React.FC = () => {
  // Pointage direct vers la page principale du guide
  const guideUrl = `https://inclusion-joseph-antique-remarkable.trycloudflare.com/guides`;

  const downloadQRCode = () => {
    const svgElement = document.getElementById('admin-qr-code');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const URLObject = window.URL || window.webkitURL || window;
    const blobURL = URLObject.createObjectURL(svgBlob);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      }
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR_Code_Guide_Principal.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
      URLObject.revokeObjectURL(blobURL);
    };

    img.src = blobURL;
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm space-y-6 max-w-xl">
      <h2 className="text-xl font-bold text-[#0f2c59]">Générateur de QR Code</h2>

      {/* Rendu du QR Code centralisé */}
      <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-gray-200 rounded-2xl space-y-4">
        <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <QRCodeSVG
            id="admin-qr-code"
            value={guideUrl}
            size={180}
            bgColor="#ffffff"
            fgColor="#0f2c59"
            level="H"
            marginSize={0}
          />
        </div>

        <p className="text-xs text-gray-500 text-center max-w-xs">
          Scannez ce QR code avec un smartphone pour accéder directement au guide principal.
        </p>

        <button
          type="button"
          onClick={downloadQRCode}
          className="px-4 py-2 bg-[#0f2c59] hover:bg-blue-900 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
        >
          Télécharger le QR Code (PNG)
        </button>
      </div>
    </div>
  );
};