import { DocType } from '../types';

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) return '0.00';
  return amount.toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatDateThai(dateStr: string | Date | undefined): string {
  if (!dateStr) return '-';
  const d = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  if (isNaN(d.getTime())) return dateStr.toString();

  const thaiMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  
  const day = d.getDate();
  const month = thaiMonths[d.getMonth()];
  const year = d.getFullYear() + 543; // พ.ศ.

  return `${day} ${month} ${year}`;
}

export function formatDateShort(dateStr: string | undefined): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear() + 543}`;
}

export function formatTaxId(taxId?: string): string {
  if (!taxId) return '-';
  const clean = taxId.replace(/\D/g, '');
  if (clean.length === 13) {
    // 0-1234-56789-01-2
    return `${clean.slice(0, 1)}-${clean.slice(1, 5)}-${clean.slice(5, 10)}-${clean.slice(10, 12)}-${clean.slice(12)}`;
  }
  return taxId;
}

export function getDocTypeName(type: DocType): { titleTh: string; titleEn: string; code: string; color: string; badgeClass: string } {
  switch (type) {
    case 'QT':
      return {
        titleTh: 'ใบเสนอราคา',
        titleEn: 'QUOTATION',
        code: 'QT',
        color: 'sky',
        badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
      };
    case 'BL':
      return {
        titleTh: 'ใบวางบิล / ใบแจ้งหนี้',
        titleEn: 'BILLING / INVOICE',
        code: 'BL',
        color: 'amber',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    case 'TI':
      return {
        titleTh: 'ใบกำกับภาษี / ใบส่งของ',
        titleEn: 'TAX INVOICE / DELIVERY ORDER',
        code: 'TI',
        color: 'emerald',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    case 'RC':
      return {
        titleTh: 'ใบเสร็จรับเงิน',
        titleEn: 'RECEIPT',
        code: 'RC',
        color: 'purple',
        badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
      };
  }
}
