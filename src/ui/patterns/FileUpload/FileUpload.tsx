'use client';

import { FileText, FolderOpen, Upload, X } from 'lucide-react';
import {
  type ChangeEvent,
  type ComponentProps,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react';

import { Progress } from '../../components/Progress/Progress';
import { cn } from '../../utils/cn';

export type FileUploadProps = ComponentProps<'div'>;

export function FileUpload({ className, ...props }: FileUploadProps) {
  return <div className={cn('flex flex-col gap-3', className)} {...props} />;
}

export type FileRejection = { file: File; reason: 'accept' | 'maxSize' };

/**
 * `accept` 속성은 브라우저 파일 선택창에서 후보를 걸러줄 뿐, 드래그 앤 드롭으로
 * 들어온 파일에는 적용되지 않는다. 두 경로 모두 같은 기준으로 검증하기 위해
 * 직접 매칭한다.
 */
function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) {
    return true;
  }

  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();

  return accept
    .split(',')
    .map((pattern) => pattern.trim().toLowerCase())
    .some((pattern) => {
      if (pattern.startsWith('.')) {
        return fileName.endsWith(pattern);
      }
      if (pattern.endsWith('/*')) {
        return fileType.startsWith(pattern.slice(0, -1));
      }
      return fileType === pattern;
    });
}

/** 폴더 드롭도 폴더 선택 입력과 같은 상대경로를 넘긴다. 파일 바이트는 변경하지 않는다. */
function withRelativePath(file: File, relativePath: string): File {
  try {
    Object.defineProperty(file, 'webkitRelativePath', {
      value: relativePath,
      configurable: true,
    });
    return file;
  } catch {
    // 확장이 막힌 File은 Blob을 공유하는 File로 감싸 원본 이름·형식·수정 시간을 보존한다.
    const copy = new File([file], file.name, {
      type: file.type,
      lastModified: file.lastModified,
    });
    Object.defineProperty(copy, 'webkitRelativePath', {
      value: relativePath,
      configurable: true,
    });
    return copy;
  }
}

/**
 * 드롭된 항목(파일·폴더)을 따라 내려가 파일을 모은다. 폴더는 `dataTransfer.files` 에 담기지 않고
 * `webkitGetAsEntry()` 로만 열 수 있다. `readEntries` 는 한 번에 일부만 주므로 빈 배열이 올 때까지 반복한다.
 */
async function readEntryFiles(
  entry: FileSystemEntry,
  parentPath = '',
): Promise<File[]> {
  if (entry.isFile) {
    return new Promise((resolve) => {
      (entry as FileSystemFileEntry).file(
        (file) =>
          resolve([
            parentPath
              ? withRelativePath(
                  file,
                  `${parentPath}/${entry.name || file.name}`,
                )
              : file,
          ]),
        () => resolve([]),
      );
    });
  }
  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    const readBatch = () =>
      new Promise<FileSystemEntry[]>((resolve) => {
        reader.readEntries(
          (entries) => resolve(Array.from(entries)),
          () => resolve([]),
        );
      });
    const all: FileSystemEntry[] = [];
    let batch = await readBatch();
    while (batch.length > 0) {
      all.push(...batch);
      batch = await readBatch();
    }
    const directoryPath = [parentPath, entry.name].filter(Boolean).join('/');
    const nested = await Promise.all(
      all.map((child) => readEntryFiles(child, directoryPath)),
    );
    return nested.flat();
  }
  return [];
}

/** 드롭 데이터에서 파일을 꺼낸다 — 폴더면 하위 폴더까지(엔트리 API가 없는 환경은 `files` 그대로) */
async function filesFromDrop(dataTransfer: DataTransfer): Promise<File[]> {
  const items = Array.from(dataTransfer.items ?? []);
  if (items.length > 0 && typeof items[0].webkitGetAsEntry === 'function') {
    // 엔트리는 drop 이벤트가 끝나기 전에(동기로) 꺼내 둬야 한다 — 이후엔 비워진다
    const entries = items
      .map((item) => item.webkitGetAsEntry())
      .filter((entry): entry is FileSystemEntry => entry != null);
    if (entries.length > 0) {
      const nested = await Promise.all(
        entries.map((entry) => readEntryFiles(entry)),
      );
      return nested.flat();
    }
  }
  return Array.from(dataTransfer.files);
}

export type FileUploadDropzoneProps = Omit<
  ComponentProps<'label'>,
  'onDrop' | 'children'
> & {
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  maxSize?: number;
  /**
   * 폴더도 받는다. 드롭한 폴더는 하위 폴더까지 파일을 모으고, 영역 안에 「폴더 선택」 버튼이 생긴다
   * (영역 클릭은 그대로 파일 선택). 상대경로는 `File.webkitRelativePath`로 전달한다. 빈 폴더는 파일이 없어 반환하지 않는다. 모은 파일에도 `accept`·`maxSize` 가 똑같이 적용된다 — 폴더에
   * 섞인 `.DS_Store` 같은 파일은 `onFilesRejected` 로 넘어간다. 기본 false
   */
  allowDirectory?: boolean;
  /** `allowDirectory` 일 때 폴더 선택 버튼 글자. 기본 「폴더 선택」 */
  directoryLabel?: ReactNode;
  onFilesSelected: (files: File[]) => void;
  onFilesRejected?: (rejections: FileRejection[]) => void;
  children?: ReactNode;
};

export function FileUploadDropzone({
  className,
  accept,
  multiple = true,
  disabled,
  maxSize,
  allowDirectory = false,
  directoryLabel = '폴더 선택',
  onFilesSelected,
  onFilesRejected,
  children,
  ...props
}: FileUploadDropzoneProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const directoryInputRef = useRef<HTMLInputElement>(null);

  function processFiles(files: Iterable<File>) {
    const accepted: File[] = [];
    const rejected: FileRejection[] = [];

    for (const file of Array.from(files)) {
      if (!matchesAccept(file, accept)) {
        rejected.push({ file, reason: 'accept' });
      } else if (maxSize !== undefined && file.size > maxSize) {
        rejected.push({ file, reason: 'maxSize' });
      } else {
        accepted.push(file);
      }
    }

    if (accepted.length > 0) {
      onFilesSelected(accepted);
    }
    if (rejected.length > 0) {
      onFilesRejected?.(rejected);
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDraggingOver(false);
    if (disabled) {
      return;
    }
    if (!allowDirectory) {
      // 폴더를 받지 않으면 예전처럼 바로(동기) 처리한다
      processFiles(event.dataTransfer.files);
      return;
    }
    // 폴더는 하위 항목을 비동기로 읽는다 — 엔트리는 filesFromDrop 안에서 이벤트가 끝나기 전에 꺼낸다
    void filesFromDrop(event.dataTransfer).then(processFiles);
  }

  // 폴더 선택 — label 안이라 클릭이 label 기본 동작(파일 선택창)으로 번지지 않게 막고 폴더 입력을 연다
  function openDirectoryPicker(event: MouseEvent | KeyboardEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!disabled) {
      directoryInputRef.current?.click();
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) {
      processFiles(event.target.files);
    }
    event.target.value = '';
  }

  return (
    <>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) {
            setIsDraggingOver(true);
          }
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDrop}
        className={cn(
          // relative: 안의 sr-only 입력(absolute)이 이 영역 기준으로 놓이게 — 없으면 먼 상위 기준으로 놓여
          // 클릭 · 포커스 때 브라우저가 그쪽으로 스크롤해 상세 창이 밀려 잘린다(mes 자재 상세 첨부, 2026-12-03)
          'relative flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-xl)] border-2 border-dashed p-8 text-center transition-colors',
          'border-[var(--color-border-default)] text-[var(--color-text-secondary)]',
          'hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-subtle)]',
          'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--color-border-accent)] has-[:focus-visible]:ring-offset-2',
          'has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[:disabled]:hover:border-[var(--color-border-default)] has-[:disabled]:hover:bg-transparent',
          isDraggingOver &&
            'border-[var(--color-border-accent)] bg-[var(--color-bg-subtle)]',
          className,
        )}
        {...props}
      >
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
        />
        {children ?? (
          <>
            <Upload className="size-6" aria-hidden />
            <p className="text-[length:var(--text-body-sm)]">
              {allowDirectory
                ? '파일·폴더를 드래그하거나 클릭해서 업로드하세요'
                : '파일을 드래그하거나 클릭해서 업로드하세요'}
            </p>
          </>
        )}
        {allowDirectory && (
          // label 안에는 입력 요소(button 포함)를 하나만 둘 수 있어 span + role=button 으로 만든다
          <span
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled || undefined}
            onClick={openDirectoryPicker}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                openDirectoryPicker(event);
              }
            }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] px-2.5 py-1',
              'text-[length:var(--text-caption)] font-medium text-[var(--color-text-primary)] transition-colors',
              'hover:bg-[var(--color-bg-muted)] focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:outline-none',
            )}
          >
            <FolderOpen className="size-3.5" aria-hidden />
            {directoryLabel}
          </span>
        )}
      </label>
      {allowDirectory && (
        // 폴더 선택 입력 — label 의 연결 대상이 되지 않도록 label 밖에 둔다
        <input
          ref={(element) => {
            directoryInputRef.current = element;
            // webkitdirectory 는 React 타입에 없어 속성으로 직접 단다
            element?.setAttribute('webkitdirectory', '');
            element?.setAttribute('directory', '');
          }}
          type="file"
          multiple
          disabled={disabled}
          onChange={handleChange}
          hidden
        />
      )}
    </>
  );
}

export type FileUploadListProps = ComponentProps<'ul'>;

export function FileUploadList({ className, ...props }: FileUploadListProps) {
  return <ul className={cn('flex flex-col gap-2', className)} {...props} />;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes}B`;
  }

  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value < 10 ? 1 : 0)}${units[unitIndex]}`;
}

export type FileUploadItemProps = Omit<ComponentProps<'li'>, 'children'> & {
  fileName: string;
  fileSize?: number;
  progress?: number;
  error?: string;
  onRemove?: () => void;
};

export function FileUploadItem({
  className,
  fileName,
  fileSize,
  progress,
  error,
  onRemove,
  ...props
}: FileUploadItemProps) {
  return (
    <li
      className={cn(
        'flex items-center gap-3 rounded-[var(--radius-lg)] border p-3',
        'border-[var(--color-border-default)] bg-[var(--color-bg-surface)]',
        error && 'border-[var(--color-border-error)]',
        className,
      )}
      {...props}
    >
      <FileText
        className="size-5 shrink-0 text-[var(--color-text-tertiary)]"
        aria-hidden
      />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-[length:var(--text-body-sm)] font-medium text-[var(--color-text-primary)]">
          {fileName}
        </p>
        {error ? (
          <p className="text-[length:var(--text-caption)] text-[var(--color-text-error)]">
            {error}
          </p>
        ) : (
          <>
            {fileSize !== undefined && (
              <p className="text-[length:var(--text-caption)] text-[var(--color-text-tertiary)]">
                {formatFileSize(fileSize)}
              </p>
            )}
            {progress !== undefined && (
              <Progress value={progress} className="h-1" />
            )}
          </>
        )}
      </div>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="삭제"
          className={cn(
            'inline-flex h-8 w-8 shrink-0 items-center justify-center',
            'rounded-[var(--radius-md)] text-[var(--color-text-secondary)] transition-colors',
            'hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]',
            'focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:outline-none',
          )}
        >
          <X className="size-4" />
        </button>
      )}
    </li>
  );
}
