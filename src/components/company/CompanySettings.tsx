import React, { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, sampleCompany } from '../../db';
import { CompanyProfile, BankAccount } from '../../types';
import { Building2, Plus, Trash2, Upload, QrCode, Check, Save } from 'lucide-react';

export const CompanySettings: React.FC = () => {
  const companyFromDb = useLiveQuery(() => db.company.get('default_company'), []);
  const [formData, setFormData] = useState<CompanyProfile>(sampleCompany);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const stampInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (companyFromDb) {
      setFormData(companyFromDb);
    }
  }, [companyFromDb]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('ขนาดรูปภาพต้องไม่เกิน 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setFormData((prev) => ({ ...prev, logoUrl: uploadEvent.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStampUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('ขนาดรูปภาพต้องไม่เกิน 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setFormData((prev) => ({ ...prev, stampUrl: uploadEvent.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddBankAccount = () => {
    const newBank: BankAccount = {
      id: `bank_${Date.now()}`,
      bankName: 'ธนาคารกสิกรไทย (KBANK)',
      accountName: formData.name,
      accountNumber: '',
      branch: '',
      promptPayNumber: formData.taxId,
      isDefault: formData.bankAccounts.length === 0,
    };
    setFormData((prev) => ({
      ...prev,
      bankAccounts: [...prev.bankAccounts, newBank],
    }));
  };

  const handleRemoveBankAccount = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.filter((b) => b.id !== id),
    }));
  };

  const handleBankChange = (index: number, field: keyof BankAccount, value: any) => {
    const updated = [...formData.bankAccounts];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'isDefault' && value === true) {
      updated.forEach((b, i) => {
        if (i !== index) b.isDefault = false;
      });
    }
    setFormData((prev) => ({ ...prev, bankAccounts: updated }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('กรุณากรอกชื่อบริษัท');
      return;
    }

    const payload: CompanyProfile = {
      ...formData,
      id: 'default_company',
      updatedAt: new Date().toISOString(),
    };

    await db.company.put(payload);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Building2 className="h-7 w-7 text-sky-600" />
            ข้อมูลองค์กร / บริษัท (Company Profile)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            ตั้งค่าชื่อบริษัท เลขประจำตัวผู้เสียภาษี โลโก้ บัญชีธนาคาร และเงื่อนไขที่แสดงบนเอกสาร
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
            <span>1. ข้อมูลพื้นฐานและที่ตั้ง</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Logo and Stamp Uploads */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">โลโก้องค์กร (Logo)</label>
                <input
                  type="file"
                  ref={logoInputRef}
                  onChange={handleLogoUpload}
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="hidden"
                />
                <div
                  onClick={() => logoInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 hover:border-sky-500 rounded-xl p-3 text-center cursor-pointer bg-slate-50 hover:bg-sky-50/50 transition-colors flex flex-col items-center justify-center min-h-[110px]"
                >
                  {formData.logoUrl ? (
                    <div className="flex flex-col items-center">
                      <img
                        src={formData.logoUrl}
                        alt="Logo"
                        className="max-h-16 max-w-full object-contain mb-1"
                      />
                      <span className="text-[10px] text-sky-600">คลิกเพื่อเปลี่ยนโลโก้</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-slate-400">
                      <Upload className="h-6 w-6 mb-1" />
                      <span className="text-xs font-medium">อัปโหลดโลโก้</span>
                      <span className="text-[10px]">PNG, JPG, SVG (ไม่เกิน 2MB)</span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">ตราประทับองค์กร (Seal / Stamp)</label>
                <input
                  type="file"
                  ref={stampInputRef}
                  onChange={handleStampUpload}
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="hidden"
                />
                <div
                  onClick={() => stampInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 hover:border-sky-500 rounded-xl p-3 text-center cursor-pointer bg-slate-50 hover:bg-sky-50/50 transition-colors flex flex-col items-center justify-center min-h-[100px]"
                >
                  {formData.stampUrl ? (
                    <div className="flex flex-col items-center">
                      <img
                        src={formData.stampUrl}
                        alt="Stamp"
                        className="max-h-14 max-w-full object-contain mb-1"
                      />
                      <span className="text-[10px] text-sky-600">คลิกเพื่อเปลี่ยนตราประทับ</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-slate-400">
                      <Upload className="h-5 w-5 mb-1" />
                      <span className="text-xs">อัปโหลดตราประทับ</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Company Main Details */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  ชื่อบริษัท / ห้างหุ้นส่วนจำกัด / องค์กร *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium focus:border-sky-500 focus:outline-hidden"
                  placeholder="เช่น บริษัท สเตชั่น เทคโนโลยี จำกัด"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    เลขประจำตัวผู้เสียภาษีอากร (13 หลัก) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={13}
                    value={formData.taxId}
                    onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-sky-500 focus:outline-hidden"
                    placeholder="01055xxxxxxxx"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">ประเภทสำนักงาน</label>
                  <select
                    value={formData.branchType}
                    onChange={(e) => setFormData({ ...formData, branchType: e.target.value as 'head' | 'branch' })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                  >
                    <option value="head">สำนักงานใหญ่ (Head Office)</option>
                    <option value="branch">สาขา (Branch)</option>
                  </select>
                </div>
              </div>

              {formData.branchType === 'branch' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">รหัสสาขา (5 หลัก)</label>
                    <input
                      type="text"
                      value={formData.branchCode || ''}
                      onChange={(e) => setFormData({ ...formData, branchCode: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                      placeholder="00001"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อสาขา</label>
                    <input
                      type="text"
                      value={formData.branchName || ''}
                      onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                      placeholder="สาขาเซ็นทรัลเวิลด์"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  ที่อยู่สำนักงานสำหรับออกใบกำกับภาษี *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                  placeholder="บ้านเลขที่ อาคาร ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">เบอร์โทรศัพท์ *</label>
                  <input
                    type="text"
                    required
                    value={formData.tel}
                    onChange={(e) => setFormData({ ...formData, tel: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                    placeholder="02-xxx-xxxx"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">อีเมลติดต่อ</label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                    placeholder="info@company.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">เว็บไซต์</label>
                  <input
                    type="text"
                    value={formData.website || ''}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bank Accounts Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <QrCode className="h-5 w-5 text-sky-600" />
              <span>2. บัญชีธนาคาร & พร้อมเพย์ สำหรับรับชำระเงิน</span>
            </h2>
            <button
              type="button"
              onClick={handleAddBankAccount}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              เพิ่มบัญชีธนาคาร
            </button>
          </div>

          <div className="space-y-3">
            {formData.bankAccounts.map((bank, index) => (
              <div
                key={bank.id || index}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">ธนาคาร</label>
                    <input
                      type="text"
                      value={bank.bankName}
                      onChange={(e) => handleBankChange(index, 'bankName', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white focus:outline-hidden focus:border-sky-500"
                      placeholder="เช่น ธนาคารกสิกรไทย"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">ชื่อบัญชี</label>
                    <input
                      type="text"
                      value={bank.accountName}
                      onChange={(e) => handleBankChange(index, 'accountName', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white focus:outline-hidden focus:border-sky-500"
                      placeholder="ชื่อบัญชีธนาคาร"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">เลขที่บัญชี</label>
                    <input
                      type="text"
                      value={bank.accountNumber}
                      onChange={(e) => handleBankChange(index, 'accountNumber', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono bg-white focus:outline-hidden focus:border-sky-500"
                      placeholder="xxx-x-xxxxx-x"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      เลขพร้อมเพย์ (สำหรับสร้าง QR)
                    </label>
                    <input
                      type="text"
                      value={bank.promptPayNumber || ''}
                      onChange={(e) => handleBankChange(index, 'promptPayNumber', e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono bg-white focus:outline-hidden focus:border-sky-500"
                      placeholder="เบอร์มือถือ หรือ เลขผู้เสียภาษี 13 หลัก"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bank.isDefault}
                      onChange={(e) => handleBankChange(index, 'isDefault', e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                    />
                    <span>เป็นบัญชีหลักสำหรับแสดงในเอกสาร</span>
                  </label>

                  {formData.bankAccounts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveBankAccount(bank.id)}
                      className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      ลบบัญชีนี้
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Default Notes & Terms */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3">
            3. ข้อความเงื่อนไขเริ่มต้น (Default Terms & Conditions)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                เงื่อนไขในใบเสนอราคา (Quotation Terms)
              </label>
              <textarea
                rows={3}
                value={formData.defaultTermsQT || ''}
                onChange={(e) => setFormData({ ...formData, defaultTermsQT: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-hidden font-sans"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                เงื่อนไขในใบวางบิล / ใบแจ้งหนี้ (Billing Terms)
              </label>
              <textarea
                rows={3}
                value={formData.defaultTermsBL || ''}
                onChange={(e) => setFormData({ ...formData, defaultTermsBL: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-hidden font-sans"
              />
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-xs sticky bottom-4 z-20">
          <div>
            {saveSuccess && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                <Check className="h-4 w-4" /> บันทึกข้อมูลองค์กรเรียบร้อยแล้ว
              </span>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer"
          >
            <Save className="h-4 w-4" />
            บันทึกการตั้งค่า
          </button>
        </div>
      </form>
    </div>
  );
};
