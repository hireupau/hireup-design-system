import type { ComponentProps, ReactNode } from 'react';
import { cx } from '../lib/cx';
import { Avatar } from './Avatar';
import './ProfileHeader.base.css';

export interface ProfileHeaderProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Photo URL. Falls back to `initials`. */
  photo?: string;
  initials: string;
  /** `booking`: a 128px arch photo and a 24px New Burns title, for a booking in the side panel. `profile`: a large leaf-shaped photo and a 32px title, for a person's profile. */
  variant?: 'booking' | 'profile';
  /** The name or booking: "Weekly outing with David", "Jessica H". */
  title: ReactNode;
  /** Shows a verified shield after the title. */
  verified?: boolean;
  /** A line under the title in body-lg: "Disability Support Worker". */
  subtitle?: ReactNode;
  /** Muted lines: time, address, "381 Hireup bookings since November 2026". */
  meta?: ReactNode[];
  /** `Tag`s, such as "7 clients" and "Open to work". */
  tags?: ReactNode;
  /** `ActionLink`s in a row: "Message David", "View profile". */
  actions?: ReactNode;
  /** Anything below, such as a `KeyValueList variant="boxed"` for the pay estimate. */
  children?: ReactNode;
}

/** The top of a booking or a person in a side panel: photo, name in New Burns, details, tags and actions, centred. */
export function ProfileHeader({ photo, initials, variant = 'booking', title, verified, subtitle, meta, tags, actions, children, className, ...props }: ProfileHeaderProps) {
  return (
    <div {...props} data-variant={variant} className={cx('ds-profile-header', className)}>
      {variant === 'profile' ? (
        <div className="ds-profile-header-photo">{photo ? <img src={photo} alt="" /> : <Avatar fallback={initials} size="2xl" shape="leaf" />}</div>
      ) : (
        <Avatar src={photo} fallback={initials} alt="" size="2xl" shape="arch" />
      )}
      <div className="ds-profile-header-text">
        <h2 className="ds-profile-header-title">
          {title}
          {verified && (
            <svg className="ds-profile-header-verified" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Verified">
              <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          )}
        </h2>
        {subtitle && <p className="ds-profile-header-subtitle">{subtitle}</p>}
        {meta?.map((m, i) => (
          <p key={i} className="ds-profile-header-meta">
            {m}
          </p>
        ))}
        {tags && <div className="ds-profile-header-tags">{tags}</div>}
      </div>
      {actions && <div className="ds-profile-header-actions">{actions}</div>}
      {children}
    </div>
  );
}
