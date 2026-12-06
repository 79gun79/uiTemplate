/**
 * NumberStepper 계산(순수 함수) — 값은 입력 중 빈칸 · '1.' 같은 중간 상태를 허용하려고 문자열로 다룬다.
 * `decimals`(소수 자릿수)가 0 이면 정수만, 1 이상이면 그 자릿수까지 소수를 받는다.
 */

export type StepRange = { min?: number; max?: number };

/** 범위 안으로 자른다 */
export function clampNumber(value: number, { min, max }: StepRange): number {
  const low = min ?? Number.NEGATIVE_INFINITY;
  const high = max ?? Number.POSITIVE_INFINITY;
  return Math.min(Math.max(value, low), high);
}

/** 소수 자릿수에 맞춰 반올림(0.1 + 0.2 같은 부동소수 오차 제거) */
export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * 입력 글자를 숫자 글자만 남긴다 — 음수를 허용할 때만 맨 앞 '-',
 * decimals > 0 이면 첫 '.' 하나와 그 뒤 decimals 자리까지.
 */
export function sanitizeNumberText(
  text: string,
  allowNegative: boolean,
  decimals = 0,
): string {
  const negative = allowNegative && text.trimStart().startsWith('-');
  const sign = negative ? '-' : '';
  if (decimals <= 0) return sign + text.replace(/\D/g, '');
  const cleaned = text.replace(/[^\d.]/g, '');
  const dot = cleaned.indexOf('.');
  if (dot === -1) return sign + cleaned;
  const whole = cleaned.slice(0, dot);
  const fraction = cleaned
    .slice(dot + 1)
    .replace(/\./g, '')
    .slice(0, decimals);
  return `${sign}${whole}.${fraction}`;
}

/** 이전 이름(정수 전용) — sanitizeNumberText(text, allowNegative, 0) 와 같다 */
export function sanitizeIntegerText(text: string, allowNegative: boolean) {
  return sanitizeNumberText(text, allowNegative, 0);
}

/** 문자열을 숫자로 — 빈칸 · '-' · '.' 만 있으면 undefined('1.' 은 1) */
export function parseNumberText(text: string): number | undefined {
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(text)) return undefined;
  return Number(text);
}

/** 이전 이름 — 정수 글자만 숫자로 */
export function parseInteger(text: string): number | undefined {
  if (!/^-?\d+$/.test(text)) return undefined;
  return Number(text);
}

/**
 * 버튼 · 화살표 키로 한 단계 올리거나 내린 값.
 * 지금 값이 비었으면 + 는 max(min, step), − 는 min(없으면 0)에서 시작한다. 결과는 decimals 자리로 반올림.
 */
export function stepFrom(
  text: string,
  direction: 1 | -1,
  step: number,
  range: StepRange,
  decimals = 0,
): string {
  const current = parseNumberText(text);
  // 빈칸에서 + 는 한 단계(min 보다 작으면 min)부터 — min 0 인 칸에서 + 를 눌러 0 이 되는 헛동작을 막는다
  const start =
    direction === 1 ? Math.max(range.min ?? 0, step) : (range.min ?? 0);
  const next = current === undefined ? start : current + direction * step;
  return String(roundTo(clampNumber(next, range), decimals));
}

/** 포커스를 떠날 때: 숫자면 자릿수 · 범위로 맞추고('1.' → '1'), 숫자가 아니면 빈칸(필수 검증은 폼이 한다) */
export function normalizeOnBlur(
  text: string,
  range: StepRange,
  decimals = 0,
): string {
  const current = parseNumberText(text);
  return current === undefined
    ? ''
    : String(roundTo(clampNumber(current, range), decimals));
}
