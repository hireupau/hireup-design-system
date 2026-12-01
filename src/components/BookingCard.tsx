import type { ReactNode } from 'react';
import { Avatar } from './Avatar';
import { Card, type CardProps } from './Card';
import { Tag } from './Tag';
import { cx } from '../lib/cx';
import './BookingCard.base.css';

export interface BookingCardProps extends Omit<CardProps, 'title' | 'variant'> {
  /** The client's photo. Falls back to `initials`. */
  photo?: string;
  /** Two letters, shown if there's no photo. */
  initials: string;
  /** Time and place, above the title: "9:00am – 11:30am · Marrickville". */
  when: ReactNode;
  /** "Name — what the session is": "Leila L — Help getting ready for a new job". */
  title: ReactNode;
  /** A line under the title, such as the address. Mostly for `featured`. */
  detail?: ReactNode;
  /** Not yet confirmed: grey card, dashed outline and a "Pending" tag. */
  pending?: boolean;
  /** Today's main booking: a 128px photo and the title in the heading font. */
  featured?: boolean;
  /** Trailing action, usually `<ActionLink>See booking</ActionLink>`. */
  action?: ReactNode;
}

/** A booking in the schedule: the client's photo, when and where, what it is, and an action. */
export function BookingCard({ photo, initials, when, title, detail, pending, featured, action, className, ...props }: BookingCardProps) {
  return (
    <Card
      {...props}
      variant={pending ? 'pending' : 'flat'}
      data-featured={featured || undefined}
      className={cx('ds-booking-card', className)}
    >
      <Avatar src={photo} fallback={initials} alt="" shape="arch" size={featured ? '2xl' : 'xl'} />
      <div className="ds-booking-card-content">
        {pending && <Tag tone="neutral">Pending</Tag>}
        <p className="ds-booking-card-when">{when}</p>
        <p className="ds-booking-card-title">{title}</p>
        {detail && <p className="ds-booking-card-when">{detail}</p>}
      </div>
      {action && <div className="ds-booking-card-action">{action}</div>}
    </Card>
  );
}
