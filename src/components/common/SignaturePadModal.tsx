import React, { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Modal } from './Modal';
import { Eraser, Check, Upload, PenTool } from 'lucide-react';

interface SignaturePadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (signatureDataUrl: string) => void;
  initialSignature?: string;
  signerName?: string;
}

export const SignaturePadModal: React.FC<SignaturePadModalProps> = ({
  isOpen,
  onClose,
  onSave,
  signerName,
}) => {
  const sigPadRef = useRef<SignatureCanvas | null>(null);
  const [penColor, setPenColor] = useState<string>('#1e3a8a'); // Navy Blue by default for authentic ink look
  const [activeTab, setActiveTab] = useState<'draw' | 'upload'>('draw');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleClear = () => {
    sigPadRef.current?.clear();
    setUploadedImage(null);
  };

  const handleSave = () => {
    if (activeTab === 'draw') {
      if (sigPadRef.current?.isEmpty()) {
        alert('กรุณาวาดลายเซ็นก่อนบันทึก');
        return;
      }
      const dataUrl = sigPadRef.current?.getTrimmedCanvas().toDataURL('image/png');
      if (dataUrl) {
        onSave(dataUrl);
        onClose();
      }
    } else {
      if (!uploadedImage) {
        alert('กรุณาเลือกไฟล์ภาพลายเซ็น');
        return;
      }
      onSave(uploadedImage);
      onClose();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('ขนาดไฟล์ต้องไม่เกิน 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setUploadedImage(uploadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="ลายเซ็นต์อิเล็กทรอนิกส์ (E-Signature)"
      subtitle={signerName ? `สำหรับ: ${signerName}` : 'วาดหรืออัปโหลดรูปภาพลายเซ็นเพื่อประทับลงในเอกสาร'}
      maxWidth="lg"
    >
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('draw')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'draw'
                ? 'border-sky-600 text-sky-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <PenTool className="h-4 w-4" />
            วาดลายเซ็น (Draw)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'upload'
                ? 'border-sky-600 text-sky-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Upload className="h-4 w-4" />
            อัปโหลดรูปภาพ (Upload)
          </button>
        </div>

        {activeTab === 'draw' ? (
          <div>
            {/* Ink Color Selector */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500">สีหมึกลายเซ็น:</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPenColor('#1e3a8a')}
                  className={`w-6 h-6 rounded-full bg-blue-900 border-2 transition-all ${
                    penColor === '#1e3a8a' ? 'ring-2 ring-blue-400 scale-110' : 'opacity-70'
                  }`}
                  title="สีน้ำเงินเข้ม (หมึกปากกา)"
                />
                <button
                  type="button"
                  onClick={() => setPenColor('#000000')}
                  className={`w-6 h-6 rounded-full bg-black border-2 transition-all ${
                    penColor === '#000000' ? 'ring-2 ring-slate-400 scale-110' : 'opacity-70'
                  }`}
                  title="สีดำ"
                />
                <button
                  type="button"
                  onClick={() => setPenColor('#0369a1')}
                  className={`w-6 h-6 rounded-full bg-sky-700 border-2 transition-all ${
                    penColor === '#0369a1' ? 'ring-2 ring-sky-400 scale-110' : 'opacity-70'
                  }`}
                  title="สีฟ้าสด"
                />
              </div>
            </div>

            {/* Signature Canvas Box */}
            <div className="border-2 border-dashed border-slate-300 rounded-xl bg-white relative overflow-hidden shadow-inner touch-none">
              <SignatureCanvas
                ref={sigPadRef}
                penColor={penColor}
                canvasProps={{
                  className: 'w-full h-56 cursor-crosshair',
                }}
              />
              <div className="absolute bottom-2 left-4 right-4 pointer-events-none flex justify-between text-[11px] text-slate-400 border-t border-slate-200 pt-1">
                <span>เซ็นชื่อบนเส้นนี้ (Sign above line)</span>
                <span>รองรับ Touch Screen / Stylus / เมาส์</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/png,image/jpeg,image/svg+xml,image/webp"
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-sky-500 rounded-xl p-8 text-center cursor-pointer bg-slate-50 hover:bg-sky-50/50 transition-colors"
            >
              {uploadedImage ? (
                <div className="flex flex-col items-center gap-3">
                  <img
                    src={uploadedImage}
                    alt="Uploaded Signature"
                    className="max-h-32 object-contain bg-white p-2 rounded-lg border border-slate-200 shadow-xs"
                  />
                  <p className="text-xs text-slate-500">คลิกเพื่อเปลี่ยนรูปภาพใหม่</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="h-10 w-10 text-slate-400" />
                  <p className="text-sm font-medium text-slate-700">คลิกเพื่อเลือกไฟล์รูปภาพลายเซ็น</p>
                  <p className="text-xs text-slate-400">รองรับ PNG (โปร่งใสจะดีที่สุด), JPG หรือ SVG (ไม่เกิน 2MB)</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Eraser className="h-4 w-4" />
            ล้าง / เซ็นใหม่
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-sm transition-colors"
            >
              <Check className="h-4 w-4" />
              นำไปใช้ (Apply)
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
