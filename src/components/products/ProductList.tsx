import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { Product } from '../../types';
import { ProductModal } from './ProductModal';
import { Plus, Search, Edit2, Trash2, Package, Tag } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const ProductList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const products = useLiveQuery(
    () => db.products.toArray(),
    []
  );

  const filteredProducts = (products || []).filter((p) => {
    const q = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  });

  const handleDelete = async (product: Product) => {
    if (confirm(`คุณต้องการลบรายการสินค้า "${product.name}" ใช่หรือไม่?`)) {
      await db.products.delete(product.id);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Package className="h-7 w-7 text-sky-600" />
            รายการสินค้าและบริการ (Products & Services)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            แคตตาล็อกสินค้า บริการ อัตราค่าบริการ และหน่วยนับสำหรับเรียกใช้ตอนออกเอกสาร
          </p>
        </div>
        <button
          onClick={handleAddNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          เพิ่มสินค้า/บริการใหม่
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาชื่อสินค้า, รหัส, รายละเอียด..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 focus:border-sky-500 focus:outline-hidden"
          />
        </div>
        <div className="text-xs text-slate-500 px-2">
          ทั้งหมด <strong>{filteredProducts.length}</strong> รายการ
        </div>
      </div>

      {/* Product List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <Package className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">ไม่พบรายการสินค้าหรือบริการ</p>
            <p className="text-xs text-slate-400 mt-1">
              {searchTerm ? 'ลองค้นหาด้วยคำค้นอื่น หรือ' : 'เริ่มต้นเพิ่มรายการสินค้าแรกของคุณ'}
            </p>
            <button
              onClick={handleAddNew}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-sky-600 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              เพิ่มสินค้า/บริการใหม่
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5">รหัสสินค้า</th>
                  <th className="px-4 py-3.5">ชื่อสินค้า / บริการ</th>
                  <th className="px-4 py-3.5 text-center">หน่วยนับ</th>
                  <th className="px-4 py-3.5 text-right">ราคาต่อหน่วย (บาท)</th>
                  <th className="px-4 py-3.5 text-center">ประเภทภาษี</th>
                  <th className="px-4 py-3.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 font-medium">
                      {prod.code}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{prod.name}</div>
                      {prod.description && (
                        <div className="text-xs text-slate-500 mt-0.5 max-w-md truncate" title={prod.description}>
                          {prod.description}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center text-xs text-slate-600">
                      {prod.unit}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-800">
                      {formatCurrency(prod.unitPrice)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {prod.vatType === 'include' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-sky-50 text-sky-700">
                          <Tag className="h-3 w-3" /> VAT 7%
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                          ยกเว้น VAT
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleEdit(prod)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                          title="แก้ไข"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(prod)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="ลบ"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productToEdit={editingProduct}
      />
    </div>
  );
};
