import type { HTMLAttributes } from 'react';
import { cx } from './cx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** `panel` for large glass areas like the sidebar or inbox, `card` for content inside them. */
  size?: 'card' | 'panel';
}

export function Card({ size = 'card', className, ...props }: CardProps) {
  return <div className={cx('ds-glass', `ds-glass--${size}`, className)} {...props} />;
}
