'use client';

import type { ComponentProps } from 'react';

import { cn } from '../../utils/cn';

export type SkeletonProps = ComponentProps<'div'>;

/**
 * 불러오는 중인 자리. 회색 바탕 위로 옅은 빛이 지나간다(shimmer — primitives/animation.css).
 * 움직임 줄이기 설정이면 빛 대신 예전처럼 투명도만 깜빡인다(animate-pulse).
 * 빛은 ::after라 칸 밖으로 새지 않게 overflow-hidden이고, 위치는 relative 기준 —
 * 부모가 absolute로 채우는 경우(className의 absolute)도 그대로 둔다.
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-border-default)]',
        "after:animate-shimmer after:absolute after:inset-0 after:bg-gradient-to-r after:from-transparent after:via-[var(--skeleton-shine)] after:to-transparent after:content-['']",
        'motion-reduce:animate-pulse motion-reduce:after:hidden',
        className,
      )}
      {...props}
    />
  );
}
