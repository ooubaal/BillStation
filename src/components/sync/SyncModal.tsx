import React, { useState, useEffect, useRef } from 'react';
import { Modal } from '../common/Modal';
import { 
  exportDatabaseBackup, 
  importDatabaseBackup 
} from '../../db';
import { 
  OneDriveClient, 
  getSavedOneDriveAuth, 
  saveOneDriveAuth, 
  clearOneDriveAuth, 
  downloadBackupJsonFile, 
  readBackupJsonFile, 
  OneDriveAuthState 
} from '../../services/onedrive';
import { 
  Cloud, 
  Upload, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  HardDrive, 
  FileJson, 
  Key, 
  LogOut,
  FolderOpen
} from 'lucide-react';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataRestored?: () => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  isOpen,
  onClose,
  onDataRestored,
}) => {
  const [authState, setAuthState] = useState<OneDriveAuthState | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [customClientId, setCustomClientId] = useState(
    localStorage.getItem('billstation_custom_client_id') || ''
  );
  const [showCustomConfig, setShowCustomConfig] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    // Check saved token or process OAuth callback from URL
    const client = new OneDriveClient();
    const callbackResult = client.handleAuthCallback();

    if (callbackResult) {
      // User just logged in via Microsoft OAuth!
      setIsProcessing(true);
      client.getUserProfile(callbackResult.token)
        .then((profile) => {
          const newState: OneDriveAuthState = {
            accessToken: callbackResult.token,
            expiresAt: Date.now() + callbackResult.expiresIn * 1000,
            userName: profile.displayName,
            userEmail: profile.userPrincipalName,
            lastSyncedAt: new Date().toISOString(),
          };
          saveOneDriveAuth(newState);
          setAuthState(newState);
          setMessage({ type: 'success', text: `เข้าสู่ระบบ OneDrive สำเร็จ (${profile.displayName})` });
        })
        .catch((err) => {
          setMessage({ type: 'error', text: `ไม่สามารถเชื่อมต่อบัญชี: ${err.message}` });
        })
        .finally(() => setIsProcessing(false));
    } else {
      const saved = getSavedOneDriveAuth();
      setAuthState(saved);
    }
  }, [isOpen]);

  const handleConnectOneDrive = () => {
    if (customClientId) {
      localStorage.setItem('billstation_custom_client_id', customClientId.trim());
    }
    const client = new OneDriveClient(customClientId ? customClientId.trim() : undefined);
    const authUrl = client.getAuthUrl();
    window.location.href = authUrl;
  };

  const handleDisconnect = () => {
    clearOneDriveAuth();
    setAuthState(null);
    setMessage({ type: 'info', text: 'ยกเลิกการเชื่อมต่อกับ OneDrive แล้ว' });
  };

  // 1-Click Sync to OneDrive
  const handlePushToOneDrive = async () => {
    if (!authState?.accessToken) {
      setMessage({ type: 'error', text: 'กรุณาเข้าสู่ระบบ OneDrive ก่อนซิงค์' });
      return;
    }

    setIsProcessing(true);
    setMessage(null);
    try {
      const payload = await exportDatabaseBackup();
      const client = new OneDriveClient();
      await client.uploadDatabase(authState.accessToken, payload);

      const updatedAuth: OneDriveAuthState = {
        ...authState,
        lastSyncedAt: new Date().toISOString(),
      };
      saveOneDriveAuth(updatedAuth);
      setAuthState(updatedAuth);
      setMessage({ type: 'success', text: '✅ ซิงค์ฐานข้อมูลขึ้น OneDrive สำเร็จเรียบร้อยแล้ว!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: `เกิดข้อผิดพลาด: ${err.message}` });
    } finally {
      setIsProcessing(false);
    }
  };

  // 1-Click Pull from OneDrive
  const handlePullFromOneDrive = async () => {
    if (!authState?.accessToken) {
      setMessage({ type: 'error', text: 'กรุณาเข้าสู่ระบบ OneDrive ก่อน' });
      return;
    }

    if (!confirm('คำเตือน: การดึงข้อมูลจาก OneDrive จะเขียนทับข้อมูลในเครื่องปัจจุบัน ต้องการดำเนินการต่อหรือไม่?')) {
      return;
    }

    setIsProcessing(true);
    setMessage(null);
    try {
      const client = new OneDriveClient();
      const backupPayload = await client.downloadDatabase(authState.accessToken);
      await importDatabaseBackup(backupPayload);

      const updatedAuth: OneDriveAuthState = {
        ...authState,
        lastSyncedAt: new Date().toISOString(),
      };
      saveOneDriveAuth(updatedAuth);
      setAuthState(updatedAuth);
      setMessage({ type: 'success', text: '✅ ดึงข้อมูลล่าสุดจาก OneDrive มายังเครื่องนี้เรียบร้อยแล้ว!' });
      if (onDataRestored) onDataRestored();
    } catch (err: any) {
      setMessage({ type: 'error', text: `เกิดข้อผิดพลาด: ${err.message}` });
    } finally {
      setIsProcessing(false);
    }
  };

  // Local JSON File Export
  const handleExportLocalJson = async () => {
    setIsProcessing(true);
    try {
      const payload = await exportDatabaseBackup();
      downloadBackupJsonFile(payload);
      setMessage({ type: 'success', text: 'ดาวน์โหลดไฟล์สำรองข้อมูล JSON สำเร็จ' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  // Local JSON File Import
  const handleImportLocalJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm(`คุณต้องการนำเข้าข้อมูลจากไฟล์ "${file.name}" ใช่หรือไม่? (ข้อมูลเดิมจะถูกแทนที่)`)) {
      e.target.value = '';
      return;
    }

    setIsProcessing(true);
    try {
      const payload = await readBackupJsonFile(file);
      await importDatabaseBackup(payload);
      setMessage({ type: 'success', text: '✅ นำเข้าข้อมูลสำเร็จเรียบร้อยแล้ว' });
      if (onDataRestored) onDataRestored();
    } catch (err: any) {
      setMessage({ type: 'error', text: `ไม่สามารถนำเข้าข้อมูล: ${err.message}` });
    } finally {
      setIsProcessing(false);
      e.target.value = '';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="OneDrive Cloud Sync & สำรองข้อมูล"
      subtitle="เชื่อมต่อฐานข้อมูลกับ OneDrive และสำรองข้อมูลเพื่อใช้งานได้ทุกอุปกรณ์"
      maxWidth="2xl"
    >
      <div className="space-y-6">
        {/* Status Notification Message */}
        {message && (
          <div
            className={`p-3.5 rounded-xl flex items-start gap-2.5 text-xs font-medium ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : message.type === 'error'
                ? 'bg-rose-50 text-rose-800 border border-rose-200'
                : 'bg-sky-50 text-sky-800 border border-sky-200'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Section 1: Microsoft OneDrive Cloud Sync */}
        <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/60 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-sky-600 text-white shadow-xs">
                <Cloud className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">Microsoft OneDrive Sync</h3>
                <p className="text-xs text-slate-500">
                  ซิงค์ไฟล์ฐานข้อมูลตรงกับ OneDrive ของคุณแบบอัตโนมัติ
                </p>
              </div>
            </div>

            {authState?.accessToken ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" /> เชื่อมต่อแล้ว
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-600">
                ยังไม่ได้เชื่อมต่อ
              </span>
            )}
          </div>

          {authState?.accessToken ? (
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500">บัญชี Microsoft:</span>{' '}
                  <strong className="text-slate-800">{authState.userName || authState.userEmail}</strong>
                </div>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  className="inline-flex items-center gap-1 text-[11px] text-red-500 hover:text-red-700 font-medium"
                >
                  <LogOut className="h-3 w-3" /> ออกจากระบบ
                </button>
              </div>

              {authState.lastSyncedAt && (
                <div className="text-[11px] text-slate-400">
                  ซิงค์ล่าสุดเมื่อ: {new Date(authState.lastSyncedAt).toLocaleString('th-TH')}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handlePushToOneDrive}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  {isProcessing ? 'กำลังซิงค์...' : 'ซิงค์ขึ้น OneDrive (Save)'}
                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handlePullFromOneDrive}
                  className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  {isProcessing ? 'กำลังดาวน์โหลด...' : 'ดึงข้อมูลจาก OneDrive (Restore)'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleConnectOneDrive}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
              >
                <Cloud className="h-4 w-4 text-sky-400" />
                เข้าสู่ระบบด้วย Microsoft Account เพื่อซิงค์กับ OneDrive
              </button>

              <button
                type="button"
                onClick={() => setShowCustomConfig(!showCustomConfig)}
                className="text-[11px] text-sky-600 hover:underline inline-flex items-center gap-1"
              >
                <Key className="h-3 w-3" />
                {showCustomConfig ? 'ซ่อนการตั้งค่า Azure Client ID' : 'ตั้งค่า Azure App Client ID ด้วยตัวเอง (ตัวเลือกเพิ่มเติม)'}
              </button>

              {showCustomConfig && (
                <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2 text-xs">
                  <label className="block font-semibold text-slate-700">Azure OAuth Client ID</label>
                  <input
                    type="text"
                    value={customClientId}
                    onChange={(e) => setCustomClientId(e.target.value)}
                    placeholder="ใส่ Client ID จาก Azure Portal (ถ้าต้องการ)"
                    className="w-full p-2 border border-slate-300 rounded-lg font-mono text-[11px]"
                  />
                  <p className="text-[10px] text-slate-400">
                    หากเว้นว่างไว้ ระบบจะใช้ Client ID เริ่มต้น
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section 2: Manual Backup / Restore JSON (Always available) */}
        <div className="border border-slate-200 rounded-2xl p-5 bg-white space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <HardDrive className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                สำรองข้อมูลและนำเข้าไฟล์ (JSON Backup)
              </h3>
              <p className="text-xs text-slate-500">
                ดาวน์โหลดไฟล์ข้อมูลเก็บไว้ในเครื่อง หรือเลือกบันทึกเข้าโฟลเดอร์ OneDrive บน PC ของคุณ
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleExportLocalJson}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <FileJson className="h-4 w-4 text-sky-600" />
              ดาวน์โหลดไฟล์สำรอง (.json)
            </button>

            <div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImportLocalJson}
                accept=".json,application/json"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <FolderOpen className="h-4 w-4 text-amber-600" />
                นำเข้าไฟล์สำรอง (.json)
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
