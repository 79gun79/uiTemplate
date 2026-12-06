/** AmountInput 계산(순수 함수) — 0 이상 정수 금액, 화면은 천 단위 쉼표. */

/** 숫자만 남긴다(앞자리 0 은 하나만 — '007' → '7') */
export function digitsOnly(text: string): string {
  const digits = text.replace(/\D/g, '');
  return digits.replace(/^0+(?=\d)/, '');
}

/** 숫자 글자 → '47,300,000'. 빈칸은 빈칸 */
export function formatAmountText(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 값(number | undefined) → 화면 글자 */
export function amountToText(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return '';
  return formatAmountText(String(Math.max(0, Math.trunc(value))));
}

/** 화면 글자 → 값. 숫자가 없으면 undefined */
export function textToAmount(text: string): number | undefined {
  const digits = digitsOnly(text);
  return digits === '' ? undefined : Number(digits);
}

/**
 * 쉼표를 다시 넣은 뒤 커서를 둘 자리 — 커서 앞에 있던 숫자 개수가 같아지는 위치.
 * (쉼표가 생기거나 없어져도 치던 자리 그대로 이어서 칠 수 있게)
 */
export function caretAfterFormat(
  rawText: string,
  rawCaret: number,
  formatted: string,
): number {
  const digitsBefore = rawText.slice(0, rawCaret).replace(/\D/g, '').length;
  // 앞자리 0 을 지운 만큼 빼 준다
  const leadingZeros =
    /^0+(?=\d)/.exec(rawText.replace(/\D/g, ''))?.[0].length ?? 0;
  let remaining = Math.max(0, digitsBefore - leadingZeros);
  if (remaining === 0) return 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (/\d/.test(formatted[i])) remaining -= 1;
    if (remaining === 0) return i + 1;
  }
  return formatted.length;
}
