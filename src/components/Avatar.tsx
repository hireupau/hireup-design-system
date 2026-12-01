import { Avatar as BaseAvatar } from '@base-ui/react/avatar';
import type { ReactNode } from 'react';
import { withClass } from '../lib/cx';
import './Avatar.base.css';

export interface AvatarProps extends Omit<BaseAvatar.Root.Props, 'children'> {
  src?: string;
  /** Required for images: describe who it is. */
  alt?: string;
  /** Shown while the image loads or if it fails. Usually initials. */
  fallback: ReactNode;
  /** 28 / 36 / 48 / 96 / 128px. Default `md`. */
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  /** `circle` (default); `arch` for photos of people in schedules and bookings (round top, soft bottom); `leaf` for people on profiles and testimonials (one big top-right curve). */
  shape?: 'circle' | 'arch' | 'leaf';
  /** Fill behind the fallback: `accent` (default, lavender) or `neutral` (soft grey), as for the Hireup mark in Messages. */
  tone?: 'accent' | 'neutral';
}

export function Avatar({ src, alt = '', fallback, size = 'md', shape = 'circle', tone = 'accent', className, ...props }: AvatarProps) {
  return (
    <BaseAvatar.Root {...props} data-size={size} data-shape={shape} data-tone={tone} className={withClass('ds-avatar', className)}>
      {src && <BaseAvatar.Image src={src} alt={alt} className="ds-avatar-image" />}
      <BaseAvatar.Fallback className="ds-avatar-fallback">{fallback}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
