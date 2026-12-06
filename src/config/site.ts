/** 새 프로젝트를 시작할 때 먼저 바꾸는 기본 정보입니다. */
type SiteConfig = {
  name: string;
  description: string;
  headerLogo: string;
  defaultTheme: 'light' | 'dark';
};

export const siteConfig: SiteConfig = {
  name: 'Project Template',
  description: '새 프로젝트를 위한 Next.js UI 템플릿',
  headerLogo: '/logo-white-none.png',
  defaultTheme: 'light',
};
