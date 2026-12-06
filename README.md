# Next.js UI 템플릿

이전에 사용한 UI 컴포넌트, 셸, 디자인 토큰을 Next.js App Router 프로젝트의 출발점으로 정리한 템플릿입니다. 새 프로젝트에서 화면과 기능을 추가할 수 있도록 예제 페이지는 최소한으로 구성했습니다.

## 시작하기

Node.js 20.9 이상과 pnpm이 필요합니다.

```bash
pnpm install
pnpm dev
```

`http://localhost:3000`에서 확인할 수 있습니다. `pnpm typecheck`로 타입을 검사하고 `pnpm build`로 배포 빌드를 만듭니다. 빌드 후 `pnpm start`로 실행합니다.

## 새 프로젝트 설정

1. `package.json`의 `name`을 프로젝트 이름으로 바꿉니다.
2. `src/config/site.ts`에서 서비스명, 설명, 헤더 로고, 기본 테마를 설정합니다. 서비스명과 설명은 브라우저 메타데이터에도 반영됩니다.
3. `public/`의 로고와 파비콘 파일을 프로젝트 이미지로 교체합니다. 다른 파일명을 사용하면 `src/config/site.ts`의 `headerLogo`와 `src/app/layout.tsx`의 `metadata.icons` 경로도 바꿉니다.
4. `src/app/page.tsx`와 `src/components/MainShell.tsx`의 시작 화면을 프로젝트 화면으로 교체하고, 추가 경로는 `src/app/`에 만듭니다.

## 디렉터리

- `src/app/`: App Router 페이지, 루트 레이아웃, 메타데이터
- `src/config/site.ts`: 프로젝트마다 수정할 기본 정보
- `src/components/MainShell.tsx`: AppShell과 공통 UI를 사용하는 시작 화면 예제
- `src/ui/`: 기존 UI 컴포넌트, 패턴, 레이아웃, 셸, 디자인 토큰
- `src/styles.css`: Tailwind CSS, Pretendard, UI 토큰을 연결하는 전역 스타일
- `public/`: 로고와 파비콘 등의 정적 파일

공통 UI는 `src/ui`에서 가져옵니다. `<html>`의 `data-theme`은 `light` 또는 `dark`입니다. 기본 메인 색상은 블루 `#2563eb`이며, 새 프로젝트에서는 `src/ui/primitives/colors.css`의 `--color-primary-*` 팔레트를 교체하면 됩니다. 버튼·헤더·선택 상태는 `src/ui/primitives/semantic.css`의 accent 토큰을 통해 이 팔레트를 사용합니다. `src/ui`는 이 프로젝트에 포함된 복사본이므로 원본 UI의 변경 사항은 자동으로 반영되지 않습니다.
