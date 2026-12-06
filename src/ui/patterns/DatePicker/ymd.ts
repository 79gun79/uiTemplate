/**
 * `YYYY-MM-DD` 문자열 유틸 — 직접 입력(`DatePicker editable`)의 마스크·검증·변환.
 * 날짜는 로컬 Y/M/D 로 다룬다(UTC 변환으로 하루가 밀리지 않게 y/m/d 로 직접 조립).
 */

/**
 * 숫자만 남겨 `YYYY-MM-DD` 로 하이픈을 자동 삽입한다(연 4자리 뒤·월 2자리 뒤). 월(01~12)·일(01~31)은
 * 2자리가 차는 즉시 범위로 클램프해 "202406-02-05" 같은 잘못된 값 입력을 막는다.
 */
export function maskYmd(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8); // YYYYMMDD
  const y = digits.slice(0, 4);
  let m = digits.slice(4, 6);
  let d = digits.slice(6, 8);

  if (m.length === 2) {
    const mm = Math.min(Math.max(parseInt(m, 10) || 1, 1), 12);
    m = String(mm).padStart(2, '0');
  }
  if (d.length === 2) {
    const dd = Math.min(Math.max(parseInt(d, 10) || 1, 1), 31);
    d = String(dd).padStart(2, '0');
  }

  let out = y;
  if (digits.length > 4) out += `-${m}`;
  if (digits.length > 6) out += `-${d}`;
  return out;
}

/** 완전하고 유효한 `YYYY-MM-DD` 인지(실제 달력상 존재하는 날짜까지 — 2월 30일은 거짓) */
export function isValidYmd(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/** `YYYY-MM-DD` → 로컬 `Date`. 유효하지 않으면 `undefined` */
export function parseYmd(value: string): Date | undefined {
  if (!isValidYmd(value)) return undefined;
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** `Date` → `YYYY-MM-DD`(로컬 기준) */
export function formatYmd(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
