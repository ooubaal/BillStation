import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { getSavedOneDriveAuth } from '../../services/onedrive';
import { 
  Cloud, 
  Menu, 
  Plus, 
  Building2, 
  FileText, 
  FilePlus, 
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { DocType } from '../../types';

interface NavbarProps {
  onOpenSyncModal: () => void;
  onNewDocument: (docType: DocType) => void;
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSyncModal,
  onNewDocument,
  onToggleSidebar,
}) => {
  const company = useLiveQuery(() => db.company.get('default_company'), []);
  const onedriveAuth = getSavedOneDriveAuth();

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        {/* Left: Mobile Menu Toggle & Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-sky-600 flex items-center justify-center text-white shadow-sm font-bold text-lg">
              BS
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base font-sans tracking-tight">
                  BillStation
                </span>
                <span className="text-[10px] font-semibold bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full">
                  v1.0 Cloud
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium truncate max-w-[200px] sm:max-w-xs">
                {company?.name || 'ระบบออกเอกสารธุรกิจ'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Buttons & OneDrive Sync Status */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Create Dropdown / Buttons */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onNewDocument('QT')}
              className="px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg border border-sky-200 transition-colors cursor-pointer"
            >
              + ใบเสนอราคา
            </button>
            <button
              type="button"
              onClick={() => onNewDocument('TI')}
              className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
            >
              + ใบกำกับภาษี
            </button>
          </div>

          {/* OneDrive Cloud Sync Pill Button */}
          <button
            type="button"
            onClick={onOpenSyncModal}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              onedriveAuth?.accessToken
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
            title="ตั้งค่าเชื่อมต่อ OneDrive และสำรองข้อมูล"
          >
            <Cloud className={`h-4 w-4 ${onedriveAuth?.accessToken ? 'text-emerald-600' : 'text-slate-400'}`} />
            <span className="hidden md:inline">
              {onedriveAuth?.accessToken ? 'OneDrive ซิงค์แล้ว' : 'OneDrive Sync'}
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                onedriveAuth?.accessToken ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
};
