// OneDrive Cloud Sync Service (Microsoft Graph API & Local File System Sync)
import { exportDatabaseBackup, importDatabaseBackup } from '../db';
import { BackupPayload } from '../types';

const ONEDRIVE_STORAGE_KEY = 'billstation_onedrive_auth';
const ONEDRIVE_FILE_NAME = 'billstation_cloud_data.json';
const BACKUP_FOLDER_NAME = 'BillStation';

export interface OneDriveAuthState {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  userName?: string;
  userEmail?: string;
  clientId?: string;
  lastSyncedAt?: string;
}

// Get saved auth state
export function getSavedOneDriveAuth(): OneDriveAuthState | null {
  try {
    const raw = localStorage.getItem(ONEDRIVE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Save auth state
export function saveOneDriveAuth(state: OneDriveAuthState): void {
  localStorage.setItem(ONEDRIVE_STORAGE_KEY, JSON.stringify(state));
}

// Clear auth state
export function clearOneDriveAuth(): void {
  localStorage.removeItem(ONEDRIVE_STORAGE_KEY);
}

// Trigger browser download for manual backup
export function downloadBackupJsonFile(payload: BackupPayload, filename?: string): void {
  const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const name = filename || `billstation_backup_${dateStr}.json`;
  const jsonStr = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Read JSON file from file input
export async function readBackupJsonFile(file: File): Promise<BackupPayload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const data = JSON.parse(text) as BackupPayload;
        resolve(data);
      } catch (err) {
        reject(new Error('ไม่สามารถอ่านไฟล์ JSON ได้ กรุณาตรวจสอบว่าเป็นไฟล์ข้อมูลที่ถูกต้อง'));
      }
    };
    reader.onerror = () => reject(new Error('เกิดข้อผิดพลาดในการเปิดไฟล์'));
    reader.readAsText(file);
  });
}

// Microsoft Graph API Operations
export class OneDriveClient {
  private clientId: string;
  private redirectUri: string;

  constructor(clientId?: string) {
    // Default public client ID or user-specified Azure Client ID
    this.clientId = clientId || (localStorage.getItem('billstation_custom_client_id') || '4a0f44e1-e949-4171-a477-4a001712a20b');
    this.redirectUri = window.location.origin + window.location.pathname;
  }

  // Generate OAuth Login URL (PKCE / Token flow)
  getAuthUrl(): string {
    const scopes = encodeURIComponent('Files.ReadWrite AppFolder User.Read offline_access');
    const authEndpoint = 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize';
    const state = Math.random().toString(36).substring(7);
    sessionStorage.setItem('oauth_state', state);

    return `${authEndpoint}?client_id=${this.clientId}&response_type=token&redirect_uri=${encodeURIComponent(
      this.redirectUri
    )}&scope=${scopes}&state=${state}&response_mode=fragment`;
  }

  // Handle URL fragment callback after login
  handleAuthCallback(): { token: string; expiresIn: number } | null {
    if (!window.location.hash) return null;
    
    const params = new URLSearchParams(window.location.hash.substring(1));
    const token = params.get('access_token');
    const expiresIn = params.get('expires_in');

    if (token) {
      // Clear hash from URL without reloading
      window.history.replaceState(null, '', window.location.pathname);
      return {
        token,
        expiresIn: expiresIn ? parseInt(expiresIn, 10) : 3600,
      };
    }
    return null;
  }

  // Fetch User Info
  async getUserProfile(accessToken: string): Promise<{ displayName: string; userPrincipalName: string }> {
    const res = await fetch('https://graph.microsoft.com/v1.0/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) throw new Error('ไม่สามารถดึงข้อมูลบัญชี Microsoft ได้');
    return await res.json();
  }

  // Upload Backup to OneDrive (Special AppFolder / Drive Root)
  async uploadDatabase(accessToken: string, payload: BackupPayload): Promise<{ id: string; name: string }> {
    const jsonContent = JSON.stringify(payload, null, 2);
    const endpoint = `https://graph.microsoft.com/v1.0/me/drive/special/approot:/${ONEDRIVE_FILE_NAME}:/content`;
    
    const res = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: jsonContent,
    });

    if (!res.ok) {
      // Fallback to drive root folder
      const rootEndpoint = `https://graph.microsoft.com/v1.0/me/drive/root:/${BACKUP_FOLDER_NAME}/${ONEDRIVE_FILE_NAME}:/content`;
      const fallbackRes = await fetch(rootEndpoint, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: jsonContent,
      });
      if (!fallbackRes.ok) {
        throw new Error(`การอัปโหลดไป OneDrive ล้มเหลว (${fallbackRes.statusText})`);
      }
      return await fallbackRes.json();
    }

    return await res.json();
  }

  // Download Backup from OneDrive
  async downloadDatabase(accessToken: string): Promise<BackupPayload> {
    const endpoint = `https://graph.microsoft.com/v1.0/me/drive/special/approot:/${ONEDRIVE_FILE_NAME}:/content`;
    let res = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      // Try root fallback
      const rootEndpoint = `https://graph.microsoft.com/v1.0/me/drive/root:/${BACKUP_FOLDER_NAME}/${ONEDRIVE_FILE_NAME}:/content`;
      res = await fetch(rootEndpoint, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    }

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('ยังไม่พบไฟล์ฐานข้อมูลบน OneDrive กรุณากด "ซิงค์ขึ้น OneDrive" เพื่อสร้างไฟล์ครั้งแรก');
      }
      throw new Error('ไม่สามารถดึงข้อมูลจาก OneDrive ได้');
    }

    return await res.json();
  }
}
