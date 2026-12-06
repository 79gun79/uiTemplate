'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { LayoutDashboard, SunMoon } from 'lucide-react';
import {
  AppHeader,
  AppShell,
  AppSidebar,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageHeader,
  Stack,
} from '../ui';
import { siteConfig } from '../config/site';

const navigation = [
  { id: 'home', label: '시작하기', icon: LayoutDashboard, href: '/' },
];

export default function MainShell() {
  const [dark, setDark] = useState(siteConfig.defaultTheme === 'dark');

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
  };

  return (
    <AppShell
      variant="separate"
      header={
        <AppHeader
          title={siteConfig.name}
          logo={<Image src={siteConfig.headerLogo} alt="" width={36} height={29} priority />}
          actions={
            <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="테마 변경" className="text-white">
              <SunMoon size={18} />
            </Button>
          }
        />
      }
      sidebar={
        <AppSidebar
          label={siteConfig.name}
          items={navigation}
          linkComponent={Link}
          activeItemId="home"
        />
      }
    >
      <Stack gap={6}>
        <PageHeader title="프로젝트 시작하기" />
        <p className="text-sm text-[var(--color-text-secondary)]">
          {siteConfig.description}. 공통 UI를 바탕으로 새 화면을 만들어 보세요.
        </p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>프로젝트 정보</CardTitle>
              <CardDescription>이름, 설명, 로고를 한곳에서 바꿉니다.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-[var(--color-text-secondary)]">
              <code>src/config/site.ts</code>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>화면 만들기</CardTitle>
              <CardDescription>App Router에 페이지를 추가합니다.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-[var(--color-text-secondary)]">
              <code>src/app/</code>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>UI 활용</CardTitle>
              <CardDescription>기존 컴포넌트와 디자인 토큰을 사용합니다.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Badge variant="success">컴포넌트</Badge>
              <Badge variant="warning">레이아웃</Badge>
              <Badge variant="error">토큰</Badge>
            </CardContent>
          </Card>
        </div>
      </Stack>
    </AppShell>
  );
}
