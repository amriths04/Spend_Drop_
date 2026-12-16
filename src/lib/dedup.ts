function normalizeDate(date: string): string {
  return date;
}

function normalizeAmount(debit: number, credit: number): string {
  const signed = debit > 0 ? -debit : credit;
  return signed.toFixed(2);
}

function normalizeDetails(desc: string): string {
  return desc.toLowerCase().replace(/\s+/g, ' ').trim();
}

export async function computeDedupKey(tx: {
  date: string;
  description: string;
  debit: number;
  credit: number;
  balance?: number;
}): Promise<string> {
  const date = normalizeDate(tx.date);
  const amount = normalizeAmount(tx.debit, tx.credit);
  const details = normalizeDetails(tx.description);
  const balance = tx.balance != null ? tx.balance.toFixed(2) : '';
  const payload = `${date}|${amount}|${balance}|${details}`;

  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}
