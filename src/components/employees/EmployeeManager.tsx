import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { Employee } from '../../types';
import { SignaturePadModal } from '../common/SignaturePadModal';
import { Modal } from '../common/Modal';
import { Plus, UserCheck, Edit2, Trash2, PenTool, CheckCircle, ShieldCheck } from 'lucide-react';

export const EmployeeManager: React.FC = () => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSignPadOpen, setIsSignPadOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const [formData, setFormData] = useState<Partial<Employee>>({
    name: '',
    position: '',
    department: '',
    tel: '',
    email: '',
    isDefaultSigner: false,
    signatureUrl: '',
  });

  const employees = useLiveQuery(() => db.employees.toArray(), []);

  const handleAddNew = () => {
    setSelectedEmployee(null);
    setFormData({
      name: '',
      position: '',
      department: '',
      tel: '',
      email: '',
      isDefaultSigner: employees?.length === 0,
      signatureUrl: '',
    });
    setIsEditModalOpen(true);
  };

  const handleEdit = (emp: Employee) => {
    setSelectedEmployee(emp);
    setFormData(emp);
    setIsEditModalOpen(true);
  };

  const handleDelete = async (emp: Employee) => {
    if (confirm(`คุณต้องการลบข้อมูลพนักงาน "${emp.name}" ใช่หรือไม่?`)) {
      await db.employees.delete(emp.id);
    }
  };

  const handleSetDefaultSigner = async (emp: Employee) => {
    if (!employees) return;
    await db.transaction('rw', db.employees, async () => {
      for (const e of employees) {
        await db.employees.update(e.id, { isDefaultSigner: e.id === emp.id });
      }
    });
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert('กรุณากรอกชื่อ-นามสกุลพนักงาน');
      return;
    }

    const now = new Date().toISOString();
    const empData: Employee = {
      id: selectedEmployee ? selectedEmployee.id : `emp_${Date.now()}`,
      name: formData.name.trim(),
      position: formData.position?.trim() || 'พนักงาน',
      department: formData.department?.trim() || '',
      tel: formData.tel?.trim() || '',
      email: formData.email?.trim() || '',
      signatureUrl: formData.signatureUrl || '',
      isDefaultSigner: formData.isDefaultSigner || false,
      createdAt: selectedEmployee ? selectedEmployee.createdAt : now,
      updatedAt: now,
    };

    if (empData.isDefaultSigner && employees) {
      for (const e of employees) {
        if (e.id !== empData.id && e.isDefaultSigner) {
          await db.employees.update(e.id, { isDefaultSigner: false });
        }
      }
    }

    await db.employees.put(empData);
    setIsEditModalOpen(false);
  };

  const openSignPadForCurrentForm = () => {
    setIsSignPadOpen(true);
  };

  const handleSaveSignature = (sigUrl: string) => {
    setFormData((prev) => ({ ...prev, signatureUrl: sigUrl }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <UserCheck className="h-7 w-7 text-sky-600" />
            พนักงาน & ลายเซ็นต์ดิจิทัล (E-Signature)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            จัดการข้อมูลผู้มีอำนาจลงนามและพนักงาน พร้อมบันทึกลายเซ็นต์ดิจิทัลสำหรับประทับลงในเอกสารอัตโนมัติ
          </p>
        </div>
        <button
          onClick={handleAddNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          เพิ่มพนักงาน / ผู้ลงนาม
        </button>
      </div>

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {employees?.map((emp) => (
          <div
            key={emp.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
          >
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-800">{emp.name}</h3>
                  <p className="text-xs font-medium text-sky-700">{emp.position}</p>
                  {emp.department && (
                    <p className="text-xs text-slate-400 mt-0.5">แผนก: {emp.department}</p>
                  )}
                </div>
                {emp.isDefaultSigner ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="h-3 w-3" /> ผู้ลงนามหลัก
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetDefaultSigner(emp)}
                    className="text-[11px] text-slate-400 hover:text-sky-600 hover:underline"
                  >
                    ตั้งเป็นผู้ลงนามหลัก
                  </button>
                )}
              </div>

              {/* Signature Display Area */}
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-3 flex flex-col items-center justify-center min-h-[90px]">
                {emp.signatureUrl ? (
                  <div className="flex flex-col items-center">
                    <img
                      src={emp.signatureUrl}
                      alt={`ลายเซ็น ${emp.name}`}
                      className="max-h-16 object-contain"
                    />
                    <span className="text-[10px] text-emerald-600 font-medium mt-1 flex items-center gap-0.5">
                      <CheckCircle className="h-2.5 w-2.5" /> มีลายเซ็นดิจิทัลพร้อมใช้งาน
                    </span>
                  </div>
                ) : (
                  <div className="text-center">
                    <PenTool className="h-6 w-6 text-slate-300 mx-auto mb-1" />
                    <span className="text-xs text-slate-400">ยังไม่มีลายเซ็น</span>
                  </div>
                )}
              </div>

              <div className="text-xs text-slate-500 space-y-1 pt-1">
                {emp.tel && <div>📞 {emp.tel}</div>}
                {emp.email && <div>✉️ {emp.email}</div>}
              </div>
            </div>

            {/* Actions Bar */}
            <div className="bg-slate-50/70 border-t border-slate-100 px-5 py-3 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                แก้ไขล่าสุด: {new Date(emp.updatedAt).toLocaleDateString('th-TH')}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(emp)}
                  className="p-1.5 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
                  title="แก้ไขข้อมูลและลายเซ็น"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(emp)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="ลบพนักงาน"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Add / Edit Employee */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={selectedEmployee ? 'แก้ไขข้อมูลพนักงานและลายเซ็น' : 'เพิ่มพนักงานและลายเซ็นใหม่'}
        subtitle="ระบุชื่อ ตำแหน่ง และบันทึกลายเซ็นดิจิทัล"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveEmployee} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อ-นามสกุล *</label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="เช่น นายธนากร มั่นคง"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">ตำแหน่ง (Position) *</label>
              <input
                type="text"
                required
                value={formData.position || ''}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                placeholder="เช่น กรรมการผู้จัดการ / ฝ่ายการเงิน"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">แผนก</label>
              <input
                type="text"
                value={formData.department || ''}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                placeholder="เช่น การเงิน / การขาย"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">เบอร์โทรศัพท์</label>
              <input
                type="text"
                value={formData.tel || ''}
                onChange={(e) => setFormData({ ...formData, tel: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                placeholder="08x-xxx-xxxx"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">อีเมล</label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
                placeholder="employee@company.com"
              />
            </div>
          </div>

          {/* Signature Configuration Section */}
          <div className="border-t border-slate-100 pt-4">
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              ลายเซ็นต์ดิจิทัล (E-Signature)
            </label>
            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 flex items-center justify-between gap-4">
              <div className="flex-1">
                {formData.signatureUrl ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={formData.signatureUrl}
                      alt="Signature Preview"
                      className="h-14 max-w-[180px] object-contain bg-white px-2 py-1 rounded-md border border-slate-200"
                    />
                    <div className="text-xs text-slate-600">
                      <p className="font-semibold text-emerald-600">บันทึกลายเซ็นแล้ว</p>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, signatureUrl: '' })}
                        className="text-red-500 hover:underline text-[11px] mt-0.5"
                      >
                        ลบลายเซ็น
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">ยังไม่ได้บันทึกลายเซ็น</p>
                )}
              </div>
              <button
                type="button"
                onClick={openSignPadForCurrentForm}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-sky-700 bg-sky-100 hover:bg-sky-200 rounded-lg transition-colors"
              >
                <PenTool className="h-3.5 w-3.5" />
                {formData.signatureUrl ? 'วาด/เปลี่ยนลายเซ็น' : 'วาดหรืออัปโหลดลายเซ็น'}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isDefaultSigner"
              checked={formData.isDefaultSigner || false}
              onChange={(e) => setFormData({ ...formData, isDefaultSigner: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <label htmlFor="isDefaultSigner" className="text-xs font-medium text-slate-700 cursor-pointer">
              ตั้งเป็นผู้ลงนามหลักของบริษัท (เลือกคนนี้ลงในเอกสารเริ่มต้นโดยอัตโนมัติ)
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-6 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-sm transition-colors"
            >
              บันทึกข้อมูล
            </button>
          </div>
        </form>
      </Modal>

      {/* Signature Pad Modal */}
      <SignaturePadModal
        isOpen={isSignPadOpen}
        onClose={() => setIsSignPadOpen(false)}
        onSave={handleSaveSignature}
        signerName={formData.name}
      />
    </div>
  );
};
