// Thai Baht Text Conversion (แปลงตัวเลขเป็นตัวอักษรภาษาไทย)
export function thaiBahtText(num: number | null | undefined): string {
  if (num === null || num === undefined || isNaN(num)) return 'ศูนย์บาทถ้วน';

  // Handle negative numbers
  let prefix = '';
  if (num < 0) {
    prefix = 'ลบ';
    num = Math.abs(num);
  }

  // Round to 2 decimal places to prevent float precision issues
  const rounded = (Math.round(num * 100) / 100).toFixed(2);
  const [bahtStr, satangStr] = rounded.split('.');

  const digits = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const positions = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];

  function readSection(numberStr: string): string {
    let output = '';
    const len = numberStr.length;

    for (let i = 0; i < len; i++) {
      const digit = parseInt(numberStr[i], 10);
      const pos = len - i - 1;

      if (digit !== 0) {
        if (pos === 0 && digit === 1 && len > 1 && numberStr[i - 1] !== '0') {
          output += 'เอ็ด';
        } else if (pos === 1 && digit === 1) {
          output += ''; // 'สิบ' without 'หนึ่ง'
        } else if (pos === 1 && digit === 2) {
          output += 'ยี่';
        } else {
          output += digits[digit];
        }
        output += positions[pos];
      }
    }
    return output;
  }

  function readBaht(bahtString: string): string {
    if (bahtString === '0' || bahtString === '') return 'ศูนย์';
    let output = '';
    
    // Group into 6 digits for millions
    let remaining = bahtString;
    const chunks: string[] = [];
    while (remaining.length > 6) {
      chunks.unshift(remaining.slice(-6));
      remaining = remaining.slice(0, -6);
    }
    chunks.unshift(remaining);

    for (let i = 0; i < chunks.length; i++) {
      const chunkText = readSection(chunks[i]);
      if (chunkText) {
        output += chunkText;
        if (i < chunks.length - 1) {
          output += 'ล้าน';
        }
      }
    }
    return output;
  }

  const bahtVal = parseInt(bahtStr, 10);
  const satangVal = parseInt(satangStr, 10);

  if (bahtVal === 0 && satangVal === 0) {
    return 'ศูนย์บาทถ้วน';
  }

  let result = prefix;
  if (bahtVal > 0) {
    result += readBaht(bahtStr) + 'บาท';
  }

  if (satangVal === 0) {
    result += 'ถ้วน';
  } else {
    if (bahtVal === 0) {
      // e.g. 0.50 -> ห้าสิบสตางค์
      result += readSection(satangStr) + 'สตางค์';
    } else {
      result += readSection(satangStr) + 'สตางค์';
    }
  }

  return result;
}
