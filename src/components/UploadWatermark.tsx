import { useState } from 'react';
import { UploadCloud } from 'lucide-react';

export default function UploadWatermark({ logoUrl, onImagesProcessed }: { logoUrl: string | null, onImagesProcessed: (files: File[]) => void }) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    
    setIsProcessing(true);
    const processedFiles: File[] = [];

    // Load logo
    let logoImg: HTMLImageElement | null = null;
    if (logoUrl) {
      logoImg = new Image();
      logoImg.crossOrigin = "anonymous";
      logoImg.src = logoUrl;
      await new Promise((resolve) => {
        logoImg!.onload = resolve;
        logoImg!.onerror = resolve; // Continue even if logo fails
      });
    }

    for (let i = 0; i < Math.min(files.length, 10); i++) {
      const file = files[i];
      const reader = new FileReader();

      await new Promise<void>((resolveProcess) => {
        reader.onload = async (e) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d')!;
            
            canvas.width = img.width;
            canvas.height = img.height;
            
            // Draw original image
            ctx.drawImage(img, 0, 0);
            
            // Draw watermark if logo exists
            if (logoImg && logoImg.width > 0) {
              const padding = Math.floor(img.width * 0.05);
              const logoTargetWidth = Math.floor(img.width * 0.2); // Logomarca ocupa 20% da largura
              const scale = logoTargetWidth / logoImg.width;
              const logoTargetHeight = logoImg.height * scale;
              
              const x = img.width - logoTargetWidth - padding;
              const y = img.height - logoTargetHeight - padding;
              
              ctx.globalAlpha = 0.8; // Mild transparency
              ctx.drawImage(logoImg, x, y, logoTargetWidth, logoTargetHeight);
              ctx.globalAlpha = 1.0;
            }
            
            canvas.toBlob((blob) => {
              if (blob) {
                const newFile = new File([blob], file.name, { type: file.type });
                processedFiles.push(newFile);
              }
              resolveProcess();
            }, file.type, 0.9);
          };
          img.src = e.target?.result as string;
        };
        reader.readAsDataURL(file);
      });
    }

    setIsProcessing(false);
    onImagesProcessed(processedFiles);
  };

  return (
    <div className="w-full">
      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-700 border-dashed rounded-xl cursor-pointer bg-slate-800/50 hover:bg-slate-700/50 transition-all">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          {isProcessing ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500 mb-2"></div>
          ) : (
            <UploadCloud className="w-8 h-8 text-indigo-400 mb-2" />
          )}
          <p className="text-sm text-slate-400 font-medium">
            {isProcessing ? "Processando imagens..." : "Clique ou arraste fotos aqui"}
          </p>
          <p className="text-xs text-slate-500 mt-1">Até 10 imagens (PNG, JPG)</p>
        </div>
        <input type="file" className="hidden" multiple accept="image/png, image/jpeg" onChange={handleFiles} disabled={isProcessing} />
      </label>
    </div>
  );
}
