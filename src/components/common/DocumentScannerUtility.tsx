import React, { useState, useRef } from 'react';
import { Camera, Upload, RotateCw, FileText, Download, CheckCircle2, Trash2, Eye, ShieldCheck, Sparkles, Image as ImageIcon, Sliders } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface DocumentScannerUtilityProps {
  onDocumentGenerated?: (pdfBlobUrl: string, docName: string) => void;
  documentCategory?: string;
}

interface ScannedPage {
  id: string;
  dataUrl: string;
  rotation: number;
  filter: 'normal' | 'grayscale' | 'high-contrast' | 'sharpen';
}

export const DocumentScannerUtility: React.FC<DocumentScannerUtilityProps> = ({
  onDocumentGenerated,
  documentCategory = 'Academic Credential Verification'
}) => {
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [documentTitle, setDocumentTitle] = useState<string>('WAEC_OLevel_Verified_Scan');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [pdfSuccessUrl, setPdfSuccessUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);

  // File upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newPage: ScannedPage = {
            id: `page-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            dataUrl: event.target.result as string,
            rotation: 0,
            filter: 'high-contrast'
          };
          setPages((prev) => [...prev, newPage]);
        }
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Start Camera
  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.warn('Camera access error:', err);
      // Fallback: trigger file input
      if (fileInputRef.current) fileInputRef.current.click();
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 1280;
    canvas.height = videoRef.current.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      const newPage: ScannedPage = {
        id: `page-cam-${Date.now()}`,
        dataUrl,
        rotation: 0,
        filter: 'high-contrast'
      };
      setPages((prev) => [...prev, newPage]);
      stopCamera();
    }
  };

  const handleRotate = (pageId: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === pageId ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const handleFilterChange = (pageId: string, filter: ScannedPage['filter']) => {
    setPages((prev) => prev.map((p) => (p.id === pageId ? { ...p, filter } : p)));
  };

  const handleDeletePage = (pageId: string) => {
    setPages((prev) => {
      const filtered = prev.filter((p) => p.id !== pageId);
      if (activePageIndex >= filtered.length) {
        setActivePageIndex(Math.max(0, filtered.length - 1));
      }
      return filtered;
    });
  };

  // Convert all scanned pages to formatted PDF with official RGCHST header and watermark
  const handleExportPdf = async () => {
    if (pages.length === 0) return;
    setIsGeneratingPdf(true);

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      for (let i = 0; i < pages.length; i++) {
        if (i > 0) doc.addPage();
        const page = pages[i];

        // Canvas processing for rotation and filters
        const img = new Image();
        img.src = page.dataUrl;
        await new Promise((resolve) => (img.onload = resolve));

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;

        const isRotated = page.rotation === 90 || page.rotation === 270;
        canvas.width = isRotated ? img.height : img.width;
        canvas.height = isRotated ? img.width : img.height;

        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((page.rotation * Math.PI) / 180);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        ctx.restore();

        // Apply document enhancement filter
        if (page.filter === 'grayscale' || page.filter === 'high-contrast') {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;
          for (let j = 0; j < data.length; j += 4) {
            const avg = 0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2];
            if (page.filter === 'high-contrast') {
              const enhanced = avg < 140 ? avg * 0.7 : Math.min(255, avg * 1.25);
              data[j] = enhanced;
              data[j + 1] = enhanced;
              data[j + 2] = enhanced;
            } else {
              data[j] = avg;
              data[j + 1] = avg;
              data[j + 2] = avg;
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }

        const processedDataUrl = canvas.toDataURL('image/jpeg', 0.88);

        // Header
        doc.setFillColor(15, 76, 58);
        doc.rect(0, 0, 210, 16, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('RIKIYA GERAWA COLLEGE OF HEALTH SCIENCES AND TECHNOLOGY, KANO', 105, 7, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.text(`Official Digital Verification Archive • Document: ${documentTitle} (Page ${i + 1} of ${pages.length})`, 105, 12, { align: 'center' });

        // Scanned image fit within A4 margins
        const maxWidth = 180;
        const maxHeight = 245;
        const aspect = canvas.width / canvas.height;
        let drawWidth = maxWidth;
        let drawHeight = drawWidth / aspect;

        if (drawHeight > maxHeight) {
          drawHeight = maxHeight;
          drawWidth = drawHeight * aspect;
        }

        const xPos = (210 - drawWidth) / 2;
        const yPos = 20 + (maxHeight - drawHeight) / 2;

        doc.addImage(processedDataUrl, 'JPEG', xPos, yPos, drawWidth, drawHeight);

        // Footer Security Stamp
        doc.setFontSize(7);
        doc.setTextColor(120, 120, 120);
        doc.text(`Generated: ${new Date().toLocaleDateString()} | Verified RGCHST Secure Scanner Protocol`, 105, 288, { align: 'center' });
      }

      const pdfBlob = doc.output('blob');
      const blobUrl = URL.createObjectURL(pdfBlob);
      setPdfSuccessUrl(blobUrl);

      doc.save(`${documentTitle}.pdf`);

      if (onDocumentGenerated) {
        onDocumentGenerated(blobUrl, `${documentTitle}.pdf`);
      }
    } catch (err) {
      console.error('PDF Generation failed:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const currentPage = pages[activePageIndex];

  return (
    <div id="document-scanner-utility" className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-6 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-emerald-400/30">
            <Camera className="w-3.5 h-3.5" />
            Institutional Document Scanner
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Physical Document Capture & PDF Conversion
          </h2>
          <p className="text-slate-300 text-xs max-w-lg">
            Capture or upload credentials (WAEC/NECO, Birth Certificate, Acceptance Clearance), enhance scan contrast, and compile into verified multi-page PDFs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*,.pdf"
            multiple
            className="hidden"
          />
          <button
            id="btn-upload-file-scan"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm transition-all border border-white/20 flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Upload File / Photo
          </button>
          <button
            id="btn-start-camera-scan"
            onClick={startCamera}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Camera className="w-4 h-4" />
            Open Camera
          </button>
        </div>
      </div>

      {/* Live Camera View Modal */}
      {isCameraActive && (
        <div className="p-6 bg-slate-950 text-white border-b border-slate-800 flex flex-col items-center space-y-4">
          <div className="relative w-full max-w-md bg-black rounded-2xl overflow-hidden aspect-4/3 border-2 border-emerald-500/60 shadow-lg">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline />
            <div className="absolute inset-4 border-2 border-dashed border-white/50 rounded-xl pointer-events-none flex items-center justify-center">
              <span className="text-white/70 text-xs font-semibold px-2 py-1 bg-black/60 rounded">
                Align document inside frame
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={capturePhoto}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Camera className="w-4 h-4" />
              Capture Document
            </button>
            <button
              onClick={stopCamera}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Scanner Body */}
      <div className="p-6 space-y-6">
        {pages.length === 0 ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-12 text-center space-y-3 cursor-pointer transition-all bg-slate-50/50 hover:bg-emerald-50/20"
          >
            <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
              <Camera className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              No Document Pages Scanned Yet
            </h3>
            <p className="text-slate-500 text-xs max-w-md mx-auto">
              Click to upload an image of your certificate, or use your device camera to capture physical documents. Auto-contrast will sharpen text automatically.
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow-xs">
              <Upload className="w-3.5 h-3.5" />
              Select Document Image
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Preview Canvas / Active Page */}
            <div className="lg:col-span-2 bg-slate-100 rounded-2xl p-4 border border-slate-200 flex flex-col items-center justify-center min-h-[380px] relative overflow-hidden">
              {currentPage ? (
                <div className="relative max-w-full max-h-[460px] flex items-center justify-center">
                  <img
                    src={currentPage.dataUrl}
                    alt="Scanned Document"
                    style={{
                      transform: `rotate(${currentPage.rotation}deg)`,
                      filter:
                        currentPage.filter === 'grayscale'
                          ? 'grayscale(100%)'
                          : currentPage.filter === 'high-contrast'
                          ? 'contrast(150%) brightness(105%)'
                          : 'none'
                    }}
                    className="max-h-[440px] w-auto object-contain rounded-lg shadow-md border border-slate-300 transition-all duration-300"
                  />
                </div>
              ) : null}

              {/* Floating Controls */}
              {currentPage && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-sm text-white px-4 py-2 rounded-2xl flex items-center gap-3 shadow-lg border border-white/10 text-xs">
                  <button
                    onClick={() => handleRotate(currentPage.id)}
                    className="flex items-center gap-1 hover:text-emerald-400 cursor-pointer font-semibold"
                    title="Rotate 90°"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    Rotate
                  </button>
                  <span className="text-slate-600">|</span>
                  <div className="flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                    <select
                      value={currentPage.filter}
                      onChange={(e) => handleFilterChange(currentPage.id, e.target.value as any)}
                      className="bg-transparent text-white text-xs font-semibold focus:outline-hidden cursor-pointer"
                    >
                      <option value="high-contrast" className="bg-slate-900">B&W High Contrast</option>
                      <option value="grayscale" className="bg-slate-900">Grayscale</option>
                      <option value="normal" className="bg-slate-900">Original Color</option>
                    </select>
                  </div>
                  <span className="text-slate-600">|</span>
                  <button
                    onClick={() => handleDeletePage(currentPage.id)}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                    title="Delete page"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Right: Page Thumbnails & Export Settings */}
            <div className="space-y-5">
              {/* Document Metadata Form */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Document Filename
                </label>
                <input
                  type="text"
                  value={documentTitle}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                  placeholder="e.g. WAEC_Result_Fatima_Umar"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-hidden"
                />
              </div>

              {/* Thumbnails list */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Scanned Pages ({pages.length})</span>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-emerald-700 hover:underline cursor-pointer font-semibold"
                  >
                    + Add Page
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {pages.map((p, idx) => (
                    <div
                      key={p.id}
                      onClick={() => setActivePageIndex(idx)}
                      className={`relative rounded-xl overflow-hidden aspect-3/4 border-2 cursor-pointer transition-all ${
                        activePageIndex === idx ? 'border-emerald-600 ring-2 ring-emerald-600/20 shadow-xs' : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={p.dataUrl} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                      <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        #{idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <button
                  id="btn-export-pdf-scan"
                  onClick={handleExportPdf}
                  disabled={isGeneratingPdf}
                  className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  {isGeneratingPdf ? 'Compiling Official PDF...' : 'Compile & Export Verified PDF'}
                </button>

                {pdfSuccessUrl && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>PDF created and downloaded successfully!</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
