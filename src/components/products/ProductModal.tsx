import React, { useState, useEffect } from 'react';
import { Product } from '../../types';
import { Modal } from '../common/Modal';
import { db } from '../../db';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
  onSaved?: (savedProduct: Product) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onSaved,
}) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    code: '',
    name: '',
    description: '',
    unit: 'ชิ้น',
    unitPrice: 0,
    vatType: 'include',
  });

  useEffect(() => {
    if (productToEdit) {
      setFormData(productToEdit);
    } else {
      const randCode = 'PRD-' + Math.floor(100 + Math.random() * 900);
      setFormData({
        code: randCode,
        name: '',
        description: '',
        unit: 'รายการ',
        unitPrice: 0,
        vatType: 'include',
      });
    }
  }, [productToEdit, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert('กรุณากรอกชื่อสินค้าหรือบริการ');
      return;
    }

    const now = new Date().toISOString();
    const productData: Product = {
      id: productToEdit ? productToEdit.id : `prod_${Date.now()}`,
      code: formData.code || 'PRD-001',
      name: formData.name.trim(),
      description: formData.description?.trim() || '',
      unit: formData.unit?.trim() || 'ชิ้น',
      unitPrice: Number(formData.unitPrice) || 0,
      vatType: formData.vatType || 'include',
      createdAt: productToEdit ? productToEdit.createdAt : now,
      updatedAt: now,
    };

    await db.products.put(productData);
    if (onSaved) onSaved(productData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={productToEdit ? 'แก้ไขรายการสินค้า/บริการ' : 'เพิ่มสินค้า/บริการใหม่'}
      subtitle="บันทึกรายละเอียดสินค้า อัตราค่าบริการ และหน่วยนับ"
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">รหัสสินค้า / บริการ *</label>
            <input
              type="text"
              required
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="PRD-001"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อสินค้า / บริการ *</label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="เช่น บริการดูแลระบบคอมพิวเตอร์รายเดือน"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">รายละเอียดสินค้า / คำอธิบายเพิ่มเติม</label>
          <textarea
            rows={2}
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
            placeholder="รายละเอียดเพิ่มเติมที่จะพิมพ์ลงในใบเสนอราคา / ใบกำกับภาษี"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">หน่วยนับ *</label>
            <input
              type="text"
              required
              value={formData.unit || ''}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
              placeholder="ชิ้น, อัน, เครื่อง, เดือน, งวด, ชุด"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">ราคาต่อหน่วย (บาท) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={formData.unitPrice ?? 0}
              onChange={(e) => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) || 0 })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-sky-500 focus:outline-hidden"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">ประเภทภาษี</label>
            <select
              value={formData.vatType || 'include'}
              onChange={(e) => setFormData({ ...formData, vatType: e.target.value as 'include' | 'exclude' | 'exempt' })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-hidden"
            >
              <option value="include">มีภาษีมูลค่าเพิ่ม (VAT 7%)</option>
              <option value="exempt">ยกเว้นภาษี (VAT Exempt)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="px-6 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-sm transition-colors"
          >
            บันทึกรายการสินค้า
          </button>
        </div>
      </form>
    </Modal>
  );
};
