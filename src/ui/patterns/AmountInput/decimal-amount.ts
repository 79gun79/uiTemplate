/**
 * DecimalAmountInput 계산(순수 함수) — 0 이상 소수 금액을 쉼표 없는 문자열로 다룬다.
 * number 로 바꾸지 않으므로 큰 자릿수(정수 14 · 소수 6 등)도 정밀도 손실이 없다.
 */

/**
 * 입력 글자 → 쉼표 없는 값('1234.5'). 숫자와 첫 소수점만 남기고,
 * 앞자리 0 은 하나만('007' → '7'), '.5' → '0.5', 소수는 maxFractionDigits 자리까지 자른다.
 * 0 이면 소수점을 받지 않는다. 끝의 '.' 은 치는 중이라 남긴다('12.').
 */
export function normalizeDecimalText(
  text: string,
  maxFractionDigits: number,
): string {
  const cleaned = text.replace(/[^\d.]/g, '');
  const dot = cleaned.indexOf('.');
  const intRaw = dot < 0 ? cleaned : cleaned.slice(0, dot);
  const int = intRaw.replace(/^0+(?=\d)/, '');
  if (dot < 0 || maxFractionDigits <= 0) return int;
  const fraction = cleaned
    .slice(dot + 1)
    .replace(/\./g, '')
    .slice(0, maxFractionDigits);
  return `${int || '0'}.${fraction}`;
}

/** 쉼표 없는 값 → 화면 글자('1,234.5'). 소수는 받은 그대로(반올림 없음) */
export function formatDecimalText(value: string): string {
  const dot = value.indexOf('.');
  const int = dot < 0 ? value : value.slice(0, dot);
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return dot < 0 ? grouped : `${grouped}${value.slice(dot)}`;
}

const SIGNIFICANT = /[\d.]/;

/**
 * 쉼표를 다시 넣은 뒤 커서 자리 — 커서 앞 글자만 같은 규칙으로 정리했을 때의
 * 숫자 · 소수점 개수만큼 지난 위치(쉼표가 생기거나 없어져도 치던 자리 그대로).
 */
export function decimalCaretAfterFormat(
  rawText: string,
  rawCaret: number,
  formatted: string,
  maxFractionDigits: number,
): number {
  let remaining = normalizeDecimalText(
    rawText.slice(0, rawCaret),
    maxFractionDigits,
  ).length;
  if (remaining === 0) return 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (SIGNIFICANT.test(formatted[i])) remaining -= 1;
    if (remaining === 0) return i + 1;
  }
  return formatted.length;
}
