/** 'HH:mm'(24시간) 문자열 다루기 — TimePicker 의 값 계약. 순수 함수만 둔다. */

const HM_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export type Hm = { hour: number; minute: number };

/** 'HH:mm' 을 시·분으로. 형식이 틀리면 undefined */
export function parseHm(value: string | undefined): Hm | undefined {
  const match = value ? HM_PATTERN.exec(value) : null;
  if (!match) return undefined;
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

export function formatHm({ hour, minute }: Hm): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** 자정부터 몇 분째인지 — 비교용 */
export function toMinutes({ hour, minute }: Hm): number {
  return hour * 60 + minute;
}

/** 0 부터 step 간격의 분 목록(step 은 1~60 사이 60 의 약수가 아니어도 동작) */
export function getMinuteOptions(step: number): number[] {
  const safeStep = Math.min(Math.max(Math.floor(step), 1), 60);
  return Array.from(
    { length: Math.ceil(60 / safeStep) },
    (_, i) => i * safeStep,
  );
}

/** min~max 범위 안인지(경계 포함). 범위가 없으면 true */
export function isWithinRange(time: Hm, min?: Hm, max?: Hm): boolean {
  const value = toMinutes(time);
  if (min && value < toMinutes(min)) return false;
  if (max && value > toMinutes(max)) return false;
  return true;
}

/**
 * 시를 바꿀 때 쓸 분 — 지금 분을 유지하되 범위를 벗어나면 그 시에서 고를 수 있는
 * 가장 가까운 단계 분으로 옮긴다. 그 시에 고를 수 있는 분이 없으면 undefined.
 */
export function pickMinuteForHour(
  hour: number,
  preferred: number,
  minutes: number[],
  min?: Hm,
  max?: Hm,
): number | undefined {
  const allowed = minutes.filter((minute) =>
    isWithinRange({ hour, minute }, min, max),
  );
  if (allowed.length === 0) return undefined;
  if (allowed.includes(preferred)) return preferred;
  return allowed.reduce((best, minute) =>
    Math.abs(minute - preferred) < Math.abs(best - preferred) ? minute : best,
  );
}

/** 트리거 표시 — '오후 07:50' (브라우저 시간 입력과 같은 한국어 12시간 표기) */
export function formatHmLabel({ hour, minute }: Hm): string {
  const period = hour < 12 ? '오전' : '오후';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${period} ${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
