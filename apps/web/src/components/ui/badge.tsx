import type { HTMLAttributes } from 'react';

type BadgeVariant = 'default' | 'accent' | 'outline';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-surface-muted text-foreground',
  accent: 'bg-accent/10 text-accent',
  outline: 'border border-border text-muted',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = 'default', className = '', ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
