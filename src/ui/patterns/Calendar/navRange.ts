/** 연·월 드롭다운에 보여줄 기본 범위: 100년 전 1월 ~ 10년 뒤 12월. */
const YEARS_BEFORE = 100;
const YEARS_AFTER = 10;

/**
 * 팝오버 날짜 선택기의 드롭다운 탐색 범위.
 *
 * react-day-picker 의 dropdown 기본 종료 시점은 "올해 12월"이라 입사 예정일·계약
 * 종료일 같은 미래 날짜를 고를 수 없다. 이미 선택된 날짜가 기본 범위 밖이면
 * 그 날짜가 드롭다운에서 사라지지 않도록 범위를 넓힌다.
 */
export function getDropdownNavRange(
  selectedDates: ReadonlyArray<Date | undefined>,
  today: Date = new Date(),
): { startMonth: Date; endMonth: Date } {
  const years = selectedDates
    .filter((date): date is Date => date instanceof Date)
    .map((date) => date.getFullYear());
  const startYear = Math.min(today.getFullYear() - YEARS_BEFORE, ...years);
  const endYear = Math.max(today.getFullYear() + YEARS_AFTER, ...years);

  return {
    startMonth: new Date(startYear, 0, 1),
    endMonth: new Date(endYear, 11, 1),
  };
}
