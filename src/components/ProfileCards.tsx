import { useState, type ComponentProps, type ReactNode } from 'react';
import { cx } from '../lib/cx';
import { Avatar } from './Avatar';
import './ProfileCards.base.css';

export interface IconTileProps extends ComponentProps<'div'> {
  /** A 20px icon at the top. */
  icon: ReactNode;
  /** The label at the bottom: "Study and work". */
  children?: ReactNode;
}

/** A white square-ish tile with an icon at the top and a label at the bottom, three across, such as goals a worker supports. */
export function IconTile({ icon, children, className, ...props }: IconTileProps) {
  return (
    <div {...props} className={cx('ds-icon-tile', className)}>
      <span className="ds-icon-tile-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="ds-icon-tile-label">{children}</span>
    </div>
  );
}

export interface VideoCardProps extends ComponentProps<'div'> {
  /** The still shown before playing. */
  poster: string;
  /** The video. Without one, the play button only shows the caption. */
  src?: string;
  /** Names the video for screen readers: "Jessica's video intro". */
  label: string;
  /** A short caption over the bottom: "Hi, I'm Jessica…". */
  caption?: ReactNode;
}

/** A 16:9 video with a rounded frame, a darkened still, a round play button and an optional caption. */
export function VideoCard({ poster, src, label, caption, className, ...props }: VideoCardProps) {
  const [playing, setPlaying] = useState(false);
  return (
    <div {...props} className={cx('ds-video-card', className)} data-playing={playing || undefined}>
      {playing && src ? (
        <video className="ds-video-card-media" src={src} poster={poster} controls autoPlay aria-label={label} />
      ) : (
        <>
          <img className="ds-video-card-media" src={poster} alt="" />
          <button type="button" className="ds-video-card-play ds-focus-ring" aria-label={`Play ${label}`} onClick={() => setPlaying(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinejoin="round" aria-hidden="true">
              <path d="M7 5v14l11-7z" />
            </svg>
          </button>
          {caption && <p className="ds-video-card-caption">{caption}</p>}
        </>
      )}
    </div>
  );
}

export interface TestimonialCardProps extends ComponentProps<'figure'> {
  /** The client's photo. Falls back to `initials`. */
  photo?: string;
  initials: string;
  /** What they said. */
  quote: ReactNode;
  /** "James O, 19 January 2023". */
  author: ReactNode;
}

/** A client's words about a worker: leaf-shaped photo, the quote, then who said it and when. */
export function TestimonialCard({ photo, initials, quote, author, className, ...props }: TestimonialCardProps) {
  return (
    <figure {...props} className={cx('ds-testimonial', className)}>
      <Avatar src={photo} fallback={initials} alt="" size="xl" shape="leaf" />
      <div className="ds-testimonial-text">
        <blockquote className="ds-testimonial-quote">{quote}</blockquote>
        <figcaption className="ds-testimonial-author">{author}</figcaption>
      </div>
    </figure>
  );
}

/** A lavender card with one large line in New Burns, such as a fun fact about a person. Its bottom-right corner is a big curve. */
export function QuoteCard({ className, children, ...props }: ComponentProps<'blockquote'>) {
  return (
    <blockquote {...props} className={cx('ds-quote-card', className)}>
      {children}
    </blockquote>
  );
}
