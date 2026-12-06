'use client';

import {
  Command as CommandPrimitive,
  CommandEmpty as CommandEmptyPrimitive,
  CommandGroup as CommandGroupPrimitive,
  CommandInput as CommandInputPrimitive,
  CommandItem as CommandItemPrimitive,
  CommandList as CommandListPrimitive,
  CommandLoading as CommandLoadingPrimitive,
} from 'cmdk';
import { Check, ChevronsUpDown, Search } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { createContext, useContext, useState } from 'react';

import {
  DEFAULT_FIELD_SIZE,
  FIELD_CONTROL_CLASS,
  type FieldSize,
} from '../../components/fieldSize';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../components/Popover/Popover';
import { Spinner } from '../../components/Spinner/Spinner';
import { cn } from '../../utils/cn';

/** 검색 입력·항목 행이 `ComboboxRoot`(또는 `Combobox`)에 준 크기를 읽는다 */
const ComboboxSizeContext = createContext<FieldSize>(DEFAULT_FIELD_SIZE);

const SEARCH_SIZE_CLASS: Record<FieldSize, string> = {
  xs: 'h-8 text-[length:var(--text-input-dense)]',
  sm: 'h-9 text-[length:var(--text-input-dense)]',
  md: 'h-10 text-[length:var(--text-input)]/[var(--text-input-leading)]',
  lg: 'h-11 text-[length:var(--text-input)]/[var(--text-input-leading)]',
};

/** 펼친 목록 폭: 트리거와 같게(기본) · 항목 이름에 맞게(트리거 폭 이상, 400px · 화면 남은 폭까지) */
export type ComboboxListWidth = 'trigger' | 'content';

const LIST_WIDTH_CLASS: Record<ComboboxListWidth, string> = {
  trigger: 'w-[var(--radix-popover-trigger-width)]',
  content:
    'w-max min-w-[var(--radix-popover-trigger-width)] max-w-[min(400px,var(--radix-popover-content-available-width))]',
};

const ITEM_SIZE_CLASS: Record<FieldSize, string> = {
  xs: 'py-1 pr-7 pl-2 text-[length:var(--text-body-sm)]',
  sm: 'py-1.5 pr-8 pl-3 text-[length:var(--text-body-sm)]',
  md: 'py-2 pr-8 pl-3 text-sm',
  lg: 'py-2.5 pr-8 pl-3 text-sm',
};

export type ComboboxOption = {
  value: string;
  label: string;
  disabled?: boolean;
  /**
   * 검색에만 쓰는 추가 문자열(예: 사업자번호·사번·영문명). 화면에는 보이지 않고, 클라이언트 필터링일 때
   * label 과 함께 검색 대상이 된다. 비동기 검색 모드(`onSearchChange`)에서는 서버가 필터링하므로 쓰이지 않는다.
   */
  keywords?: string[];
  /**
   * 묶음 이름(예: 사업장). 하나라도 있으면 목록을 이 값으로 묶어 머리글을 붙인다 — 같은 묶음은 붙어 있어야 한다
   * (부르는 쪽이 정렬). 검색 중 비는 묶음은 머리글째 숨는다. 묶음 이름도 검색 대상.
   */
  group?: string;
};

/** 연속한 같은 group 끼리 — group 없는 옵션은 머리글 없는 묶음 */
function groupOptions(options: ComboboxOption[]) {
  const groups: Array<{ heading?: string; items: ComboboxOption[] }> = [];
  for (const option of options) {
    const last = groups.at(-1);
    if (last && last.heading === option.group) last.items.push(option);
    else groups.push({ heading: option.group, items: [option] });
  }
  return groups;
}

export type ComboboxRootProps = ComponentProps<typeof CommandPrimitive> & {
  /** 검색 입력·항목 행 높이 단계. 기본 `lg` */
  size?: FieldSize;
};

/**
 * Radix에 대응 프리미티브가 없어 커맨드 팔레트 계열의 사실상 표준 엔진인
 * `cmdk`(Command)를 감쌌다. `shouldFilter={false}`로 두면(비동기 검색 모드)
 * 자동 필터링/정렬을 끄고, 소비자가 넘겨준 옵션을 그대로 렌더링한다.
 */
export function ComboboxRoot({
  className,
  size = DEFAULT_FIELD_SIZE,
  ...props
}: ComboboxRootProps) {
  return (
    <ComboboxSizeContext.Provider value={size}>
      <CommandPrimitive
        className={cn('flex w-full flex-col overflow-hidden', className)}
        {...props}
      />
    </ComboboxSizeContext.Provider>
  );
}

export type ComboboxInputProps = ComponentProps<typeof CommandInputPrimitive>;

export function ComboboxInput({ className, ...props }: ComboboxInputProps) {
  const size = useContext(ComboboxSizeContext);

  return (
    <div className="flex items-center gap-2 border-b border-[var(--color-border-default)] px-3">
      <Search className="size-4 shrink-0 text-[var(--color-text-tertiary)]" />
      <CommandInputPrimitive
        className={cn(
          'w-full bg-transparent outline-none',
          SEARCH_SIZE_CLASS[size],
          'text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)]',
          className,
        )}
        {...props}
      />
    </div>
  );
}

export type ComboboxListProps = ComponentProps<typeof CommandListPrimitive>;

export function ComboboxList({ className, ...props }: ComboboxListProps) {
  return (
    <CommandListPrimitive
      className={cn('max-h-64 overflow-y-auto p-1', className)}
      {...props}
    />
  );
}

export type ComboboxEmptyProps = ComponentProps<typeof CommandEmptyPrimitive>;

export function ComboboxEmpty({ className, ...props }: ComboboxEmptyProps) {
  return (
    <CommandEmptyPrimitive
      className={cn(
        'py-6 text-center text-sm text-[var(--color-text-tertiary)]',
        className,
      )}
      {...props}
    />
  );
}

export type ComboboxLoadingProps = ComponentProps<
  typeof CommandLoadingPrimitive
>;

export function ComboboxLoading({
  className,
  children,
  ...props
}: ComboboxLoadingProps) {
  return (
    <CommandLoadingPrimitive
      className={cn('flex justify-center py-6', className)}
      {...props}
    >
      {children ?? <Spinner size="sm" />}
    </CommandLoadingPrimitive>
  );
}

export type ComboboxGroupProps = ComponentProps<typeof CommandGroupPrimitive>;

export function ComboboxGroup({ className, ...props }: ComboboxGroupProps) {
  return (
    <CommandGroupPrimitive
      className={cn(
        '[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5',
        '[&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-[var(--color-text-tertiary)]',
        className,
      )}
      {...props}
    />
  );
}

export type ComboboxItemProps = ComponentProps<typeof CommandItemPrimitive> & {
  selected?: boolean;
};

export function ComboboxItem({
  className,
  selected,
  children,
  ...props
}: ComboboxItemProps) {
  const size = useContext(ComboboxSizeContext);

  return (
    <CommandItemPrimitive
      className={cn(
        'relative flex cursor-default items-center gap-2 rounded-[var(--radius-md)] outline-none select-none',
        ITEM_SIZE_CLASS[size],
        'data-[selected=true]:bg-[var(--color-bg-subtle)]',
        'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
      {selected && (
        <span className="absolute right-3 flex size-4 items-center justify-center">
          <Check
            className="size-4 text-[var(--color-text-success)]"
            strokeWidth={2.5}
          />
        </span>
      )}
    </CommandItemPrimitive>
  );
}

type ComboboxBaseProps = {
  options: ComboboxOption[];
  /**
   * 검색어가 바뀔 때마다 호출된다. 넘기면 비동기(서버) 검색 모드로 동작해서
   * `options`를 그대로 렌더링하고(자체 필터링 끔), 넘기지 않으면 label 기준
   * 클라이언트 사이드 필터링을 자동으로 한다.
   */
  onSearchChange?: (search: string) => void;
  /** 팝오버가 열리고 닫힐 때 호출된다. 열릴 때마다 외부 검색 상태를 비우는 등에 쓴다 */
  onOpenChange?: (open: boolean) => void;
  /**
   * 목록에 없는 값을 **직접 입력해 고를 수** 있게 한다. 검색어가 있고 같은 값/라벨의 항목이 없으면
   * 목록 끝에 `"검색어" 직접 입력`(`createLabel`) 항목이 생기고, 고르면 검색어 자체가 값이 된다
   * (`onChange` 로 임의 텍스트가 올라간다 — 값이 id 인 곳에는 켜지 말 것).
   * 이미 직접 입력한 값(목록에 없는 현재 값)은 트리거에 표시되고 목록 맨 위에 선택된 항목으로 나온다.
   */
  allowCreate?: boolean;
  /** 직접 입력 항목의 문구. 기본 `"검색어" 직접 입력` */
  createLabel?: (search: string) => string;
  loading?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  /** 트리거·검색 입력·항목 행 높이 단계: xs 28 / sm 32 / md 40 / lg 48px. 기본 `lg` */
  size?: FieldSize;
  /**
   * 펼친 목록 폭. 기본 `trigger`(트리거와 같은 폭, 긴 이름은 줄바꿈).
   * `content` 면 가장 긴 항목에 맞춰 넓어지고(트리거 폭 이상 · 최대 400px), 그래도 넘치면 한 줄 말줄임 + title.
   * 좁은 칸이 여러 개 놓인 조회 패널처럼 칸은 넓힐 수 없지만 이름은 한 줄로 봐야 할 때 쓴다.
   */
  listWidth?: ComboboxListWidth;
  className?: string;
  renderOption?: (option: ComboboxOption) => ReactNode;
  /**
   * 트리거에 고른 값을 글자 대신 그린다(하나만 골랐을 때 — 예: 상태 색 라벨). 여러 개면 기본 「A 외 N건」.
   * 화면 읽기용 이름은 label 그대로다.
   */
  renderValue?: (option: ComboboxOption) => ReactNode;
  /** 보이는 라벨이 없을 때 트리거 이름(예: 한 묶음 안 두 번째 선택칸) */
  'aria-label'?: string;
};

export type ComboboxSingleProps = ComboboxBaseProps & {
  multiple?: false;
  /** 제어 모드일 때 선택된 값. `null`은 "선택 없음"을 의미한다. */
  value?: string | null;
  /** 비제어 모드일 때 초기 선택 값. */
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
};

export type ComboboxMultipleProps = ComboboxBaseProps & {
  multiple: true;
  /** 제어 모드일 때 선택된 값 목록. */
  value?: string[];
  /** 비제어 모드일 때 초기 선택 값 목록. */
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
};

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

function normalizeToArray(raw: string | string[] | null | undefined): string[] {
  if (!raw) {
    return [];
  }
  return Array.isArray(raw) ? raw : [raw];
}

/**
 * Popover(트리거) + cmdk(검색/필터링/키보드 탐색)를 조합한 검색형 콤보박스.
 * 사원/부서/공정/품목/설비 같은 큰 목록을 검색해서 고르는 용도.
 * `multiple`이 없거나 `false`면 단일 선택(`value`/`defaultValue`가 `string | null`)이고,
 * 항목을 선택하면 팝오버가 닫힌다. `multiple`이 `true`면 다중 선택
 * (`value`/`defaultValue`가 `string[]`)이고, 항목을 클릭할 때마다 선택/해제만
 * 토글되고 팝오버는 열린 채로 유지된다.
 * value/onChange를 주면 제어 모드, defaultValue만 주면 비제어 모드로 동작한다(두 모드 공통).
 */
export function Combobox(props: ComboboxProps) {
  const {
    options,
    onSearchChange,
    onOpenChange,
    allowCreate = false,
    createLabel = (search: string) => `"${search}" 직접 입력`,
    loading = false,
    placeholder = '선택하세요',
    searchPlaceholder = '검색...',
    emptyText = '검색 결과가 없습니다',
    disabled,
    size = DEFAULT_FIELD_SIZE,
    listWidth = 'trigger',
    className,
    renderOption,
    renderValue,
    'aria-label': ariaLabel,
  } = props;
  const fitContent = listWidth === 'content';
  // content 폭이면 항목은 한 줄 — 넘치면 말줄임하고 전체 이름은 title 로
  const itemLabel = (label: string, node: ReactNode = label) =>
    fitContent ? (
      <span className="min-w-0 truncate" title={label}>
        {node}
      </span>
    ) : (
      node
    );

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [internalValues, setInternalValues] = useState<string[]>(() =>
    normalizeToArray(props.defaultValue),
  );
  const isControlled = props.value !== undefined;
  const selectedValues = isControlled
    ? normalizeToArray(props.value)
    : internalValues;
  const isAsync = onSearchChange !== undefined;
  const query = search.trim();
  const lowerQuery = query.toLowerCase();

  // allowCreate: 목록에 없는 현재 값(이미 직접 입력한 값)도 항목·트리거 표시로 다룬다
  const customValues = allowCreate
    ? selectedValues.filter(
        (value) => !options.some((option) => option.value === value),
      )
    : [];
  const customOptions: ComboboxOption[] = customValues.map((value) => ({
    value,
    label: value,
  }));
  const selectedOptions = [
    ...options.filter((option) => selectedValues.includes(option.value)),
    ...customOptions,
  ];
  // 검색어와 맞는 직접 입력 값만 목록 맨 위에 보여준다(비동기 모드에서도 동일)
  const visibleCustomOptions = customOptions.filter(
    (option) => !lowerQuery || option.label.toLowerCase().includes(lowerQuery),
  );
  const showCreateItem =
    allowCreate &&
    query !== '' &&
    !options.some(
      (option) => option.value === query || option.label === query,
    ) &&
    !selectedValues.includes(query);

  /**
   * cmdk의 기본 필터는 CommandItem의 `value`를 검색어와 비교한다. 필터링 대상은
   * 사람이 읽는 label(예: 사원 이름)이어야 하지만, `value`에는 중복될 수 없는
   * option.value(id)를 그대로 써야 cmdk 내부 저장소에서 항목이 충돌하지 않는다
   * (동명이인처럼 label이 겹치는 경우). 그래서 value=id를 유지하고, label로
   * 매칭하는 커스텀 filter를 넘긴다.
   */
  function filterByLabel(itemValue: string, searchText: string) {
    const option = options.find((candidate) => candidate.value === itemValue);
    // 목록 옵션이 아닌 항목(직접 입력 항목·직접 입력한 값)은 이미 위에서 걸러서 넘기므로 항상 보인다
    if (!option) {
      return 1;
    }
    const needle = searchText.toLowerCase();
    const haystacks = [
      option.label,
      ...(option.keywords ?? []),
      ...(option.group ? [option.group] : []),
    ];
    return haystacks.some((text) => text.toLowerCase().includes(needle))
      ? 1
      : 0;
  }

  function renderItem(option: ComboboxOption) {
    return (
      <ComboboxItem
        key={option.value}
        value={option.value}
        disabled={option.disabled}
        selected={selectedValues.includes(option.value)}
        onSelect={() => handleSelect(option.value)}
      >
        {itemLabel(
          option.label,
          renderOption ? renderOption(option) : option.label,
        )}
      </ComboboxItem>
    );
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearch('');
    }
    onOpenChange?.(nextOpen);
  }

  function handleSelect(optionValue: string) {
    if (props.multiple) {
      const next = selectedValues.includes(optionValue)
        ? selectedValues.filter((value) => value !== optionValue)
        : [...selectedValues, optionValue];
      if (!isControlled) {
        setInternalValues(next);
      }
      props.onChange?.(next);
      return;
    }

    if (!isControlled) {
      setInternalValues(optionValue ? [optionValue] : []);
    }
    if (optionValue !== selectedValues[0]) {
      props.onChange?.(optionValue);
    }
    handleOpenChange(false);
  }

  const triggerLabel =
    selectedOptions.length === 0
      ? placeholder
      : selectedOptions.length === 1
        ? selectedOptions[0].label
        : `${selectedOptions[0].label} 외 ${selectedOptions.length - 1}건`;

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          className={cn(
            'flex w-full min-w-[240px] items-center justify-between gap-2 border',
            FIELD_CONTROL_CLASS[size],
            'border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]',
            'transition-colors outline-none',
            'focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:ring-offset-1',
            'data-[state=open]:border-[var(--color-border-accent)]',
            'disabled:cursor-not-allowed disabled:border-[var(--color-border-default)] disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--color-text-disabled)]',
            selectedOptions.length === 0 && 'text-[var(--color-text-tertiary)]',
            className,
          )}
        >
          {renderValue && selectedOptions.length === 1 ? (
            <span className="flex min-w-0 items-center">
              {renderValue(selectedOptions[0])}
            </span>
          ) : (
            <span className="truncate">{triggerLabel}</span>
          )}
          <ChevronsUpDown className="size-4 shrink-0 text-[var(--color-text-tertiary)]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn(LIST_WIDTH_CLASS[listWidth], 'p-0')}
        // 모달 Dialog 안에서도 목록 휠 스크롤이 되게 — 포털된 목록은 Dialog 스크롤 잠금(document 리스너)에서
        // 바깥으로 취급돼 막힌다. modal Popover 는 나머지 화면을 aria-hidden 처리해 쓰지 않는다.
        onWheel={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
      >
        <ComboboxRoot
          size={size}
          shouldFilter={!isAsync}
          filter={isAsync ? undefined : filterByLabel}
        >
          <ComboboxInput
            placeholder={searchPlaceholder}
            value={search}
            onValueChange={(next) => {
              setSearch(next);
              onSearchChange?.(next);
            }}
          />
          <ComboboxList>
            {loading ? (
              <ComboboxLoading />
            ) : (
              <>
                <ComboboxEmpty>{emptyText}</ComboboxEmpty>
                {visibleCustomOptions.map((option) => (
                  <ComboboxItem
                    key={`custom:${option.value}`}
                    value={option.value}
                    selected
                    onSelect={() => handleSelect(option.value)}
                  >
                    {itemLabel(option.label)}
                  </ComboboxItem>
                ))}
                {groupOptions(options).map((group, index) =>
                  group.heading === undefined ? (
                    group.items.map(renderItem)
                  ) : (
                    <ComboboxGroup
                      key={`group:${index}:${group.heading}`}
                      heading={group.heading}
                    >
                      {group.items.map(renderItem)}
                    </ComboboxGroup>
                  ),
                )}
                {showCreateItem && (
                  <ComboboxItem
                    key="create"
                    value={query}
                    onSelect={() => handleSelect(query)}
                  >
                    {itemLabel(createLabel(query))}
                  </ComboboxItem>
                )}
              </>
            )}
          </ComboboxList>
        </ComboboxRoot>
      </PopoverContent>
    </Popover>
  );
}
