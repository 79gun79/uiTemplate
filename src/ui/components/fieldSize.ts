/**
 * 입력 계열(Input · Select · Textarea · Combobox · DatePicker · DateRangePicker)의 공용 크기 체계.
 *
 * Button 과 같은 높이 단계를 쓴다: xs 28 / sm 32 / md 40 / lg 48px.
 * **기본값은 `lg`(48px)** — 이 체계가 생기기 전의 고정 크기와 같아 기존 화면이 바뀌지 않는다.
 * 화면 밀도를 낮추려면 호출부가 `size` 를 고른다. (기본값을 `md` 로 내리는 건 별도 결정.)
 *
 * 글자 크기: md·lg 는 `--text-input`(데스크탑 14px, 터치 기기 16px), xs·sm 은 `--text-input-dense`
 * (데스크탑 13px, 터치 기기 16px) — iOS Safari 는 16px 미만 입력에 포커스가 가면 화면을 확대하므로
 * 터치 기기에서는 모든 단계가 16px 로 커진다(`primitives/typography.css`, WCAG 1.4.4 때문에 viewport 로 막지 않는다).
 *
 * Tailwind JIT 는 소스에 리터럴로 있는 클래스만 만들므로 전부 정적 레코드로 적는다.
 */
export type FieldSize = 'xs' | 'sm' | 'md' | 'lg';

export const DEFAULT_FIELD_SIZE: FieldSize = 'lg';

/** 한 줄 컨트롤(Input·Select 트리거·Combobox 트리거) 높이·패딩·글자·모서리 */
export const FIELD_CONTROL_CLASS: Record<FieldSize, string> = {
  xs: 'h-7 rounded-[var(--radius-sm)] px-2 py-0 text-[length:var(--text-input-dense)]',
  sm: 'h-8 rounded-[var(--radius-md)] px-3 py-0 text-[length:var(--text-input-dense)]',
  md: 'h-10 rounded-[var(--radius-lg)] px-4 py-0 text-[length:var(--text-input)]/[var(--text-input-leading)]',
  lg: 'h-12 rounded-[var(--radius-lg)] px-4 py-3 text-[length:var(--text-input)]/[var(--text-input-leading)]',
};

/** 여러 줄 입력. 높이는 `rows`/내용이 정하고 `min-h` 가 바닥을 정한다 */
export const FIELD_TEXTAREA_CLASS: Record<FieldSize, string> = {
  xs: 'min-h-0 rounded-[var(--radius-sm)] px-2 py-1.5 text-[length:var(--text-input-dense)]',
  sm: 'min-h-20 rounded-[var(--radius-md)] px-3 py-2 text-[length:var(--text-input-dense)]',
  md: 'min-h-24 rounded-[var(--radius-lg)] px-4 py-2.5 text-[length:var(--text-input)]/[var(--text-input-leading)]',
  lg: 'min-h-28 rounded-[var(--radius-lg)] px-4 py-3 text-[length:var(--text-input)]/[var(--text-input-leading)]',
};

/**
 * 날짜 선택기 트리거(`Button variant="outline"` 위에 얹는 높이·패딩·글자).
 * `lg` 는 기존 고정값(h-12)과 같다.
 */
export const FIELD_TRIGGER_BUTTON_CLASS: Record<FieldSize, string> = {
  xs: 'h-7 rounded-[var(--radius-sm)] px-2 text-[length:var(--text-input-dense)]',
  sm: 'h-8 rounded-[var(--radius-md)] px-3 text-[length:var(--text-input-dense)]',
  md: 'h-10 text-[length:var(--text-input)]/[var(--text-input-leading)]',
  lg: 'h-12 text-[length:var(--text-input)]/[var(--text-input-leading)]',
};
