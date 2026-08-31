import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  FileCheck2, 
  Receipt, 
  Users, 
  Package, 
  Building2, 
  UserCheck, 
  Sliders, 
  Cloud, 
  X,
  CreditCard,
  Printer
} from 'lucide-react';
import { DocType } from '../../types';

export type NavTab = 
  | 'DASHBOARD'
  | 'ALL_DOCS'
  | 'QT'
  | 'BL'
  | 'TI'
  | 'RC'
  | 'CUSTOMERS'
  | 'PRODUCTS'
  | 'EMPLOYEES'
  | 'COMPANY'
  | 'PRINT_SETTINGS';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isOpen: boolean;
  onClose: () => void;
  onOpenSyncModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  onOpenSyncModal,
}) => {
  const navItems = [
    {
      group: 'ภาพรวม & สรุปข้อมูล',
      items: [
        { id: 'DASHBOARD' as NavTab, label: 'แดชบอร์ด & รายงาน', icon: LayoutDashboard },
        { id: 'ALL_DOCS' as NavTab, label: 'เอกสารทั้งหมด', icon: FileText },
      ],
    },
    {
      group: 'ออกเอกสารธุรกิจ (Documents)',
      items: [
        { id: 'QT' as NavTab, label: 'ใบเสนอราคา (QT)', icon: FileText, badgeColor: 'bg-sky-100 text-sky-700' },
        { id: 'BL' as NavTab, label: 'ใบวางบิล / แจ้งหนี้ (BL)', icon: CreditCard, badgeColor: 'bg-amber-100 text-amber-700' },
        { id: 'TI' as NavTab, label: 'ใบกำกับภาษี (TI)', icon: FileCheck2, badgeColor: 'bg-emerald-100 text-emerald-700' },
        { id: 'RC' as NavTab, label: 'ใบเสร็จรับเงิน (RC)', icon: Receipt, badgeColor: 'bg-purple-100 text-purple-700' },
      ],
    },
    {
      group: 'ฐานข้อมูลหลัก (Master Data)',
      items: [
        { id: 'CUSTOMERS' as NavTab, label: 'ฐานข้อมูลลูกค้า', icon: Users },
        { id: 'PRODUCTS' as NavTab, label: 'สินค้าและบริการ', icon: Package },
        { id: 'EMPLOYEES' as NavTab, label: 'พนักงาน & E-Signature', icon: UserCheck },
        { id: 'COMPANY' as NavTab, label: 'ข้อมูลบริษัท / องค์กร', icon: Building2 },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden no-print"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`no-print fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header on Mobile */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between lg:hidden">
          <span className="font-bold text-slate-800">เมนูหลัก (Menu)</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {navItems.map((group, groupIdx) => (
            <div key={groupIdx} className="space-y-1.5">
              <div className="px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {group.group}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                      <span>{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Bottom Cloud Sync Card */}
        <div className="p-4 border-t border-slate-100 space-y-2 bg-slate-50/50">
          <button
            type="button"
            onClick={() => {
              onOpenSyncModal();
              onClose();
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 shadow-2xs transition-colors cursor-pointer"
          >
            <Cloud className="h-4 w-4 text-sky-600" />
            <span>OneDrive Cloud Sync</span>
          </button>
          <div className="text-[10px] text-center text-slate-400">
            BillStation Local-First App
          </div>
        </div>
      </aside>
    </>
  );
};
