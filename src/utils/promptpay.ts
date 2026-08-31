// EMVCo PromptPay QR Code Payload Generator (Standard Thai QR Payment)

function crc16(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    let x = ((crc >> 8) ^ data.charCodeAt(i)) & 0xff;
    x ^= x >> 4;
    crc = ((crc << 8) ^ (x << 12) ^ (x << 5) ^ x) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tag(id: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${id}${len}${value}`;
}

export function generatePromptPayPayload(target: string, amount?: number): string {
  if (!target) return '';
  const cleanTarget = target.replace(/\D/g, '');

  let targetType = '';
  let formattedTarget = '';

  if (cleanTarget.length === 10 && cleanTarget.startsWith('0')) {
    // Mobile Phone Number (e.g. 0812345678 -> 0066812345678)
    targetType = '01';
    formattedTarget = `0066${cleanTarget.substring(1)}`;
  } else if (cleanTarget.length === 13) {
    // National ID or Tax ID (13 digits)
    targetType = '02';
    formattedTarget = cleanTarget;
  } else if (cleanTarget.length === 15) {
    // E-Wallet ID (15 digits)
    targetType = '03';
    formattedTarget = cleanTarget;
  } else {
    // Generic
    targetType = '01';
    formattedTarget = cleanTarget;
  }

  // Sub-tags for Tag 29 (Merchant Account Information)
  const aid = tag('00', 'A000000677010111');
  const merchantInfo = tag(targetType, formattedTarget);
  const tag29 = tag('29', `${aid}${merchantInfo}`);

  let payload = '';
  payload += tag('00', '01'); // Payload Format Indicator
  payload += tag('01', amount ? '12' : '11'); // Point of Initiation (11=Static, 12=Dynamic)
  payload += tag29;
  payload += tag('53', '764'); // Transaction Currency (764 = THB)

  if (amount && amount > 0) {
    const formattedAmount = amount.toFixed(2);
    payload += tag('54', formattedAmount); // Transaction Amount
  }

  payload += tag('58', 'TH'); // Country Code

  // Tag 63: Checksum
  payload += '6304';
  const checksum = crc16(payload);
  return payload + checksum;
}
