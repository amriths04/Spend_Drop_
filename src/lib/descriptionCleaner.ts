export function cleanDescription(raw: string): string {
  const refToken = /\/(DR|CR|RT|FT|UPI)\/\d+/gi;
  const bankPrefix = /^(WDL|DEP|NEFT|RTGS|IMPS|UPI|TFR|ATM|POS|CHQ|ECS)[\s\-\/]*/i;
  return raw
    .replace(refToken, '')
    .split(/\s+/)
    .map(t => t.replace(bankPrefix, ''))
    .filter(Boolean)
    .join(' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
