/** The small shared pieces. Nothing here knows anything about the mystery. */

import type { ReactNode } from 'react';

export function Rule({ className = '' }: { className?: string }) {
  return <div className={`rule ${className}`} />;
}

export function SmallCaps({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`smallcaps ${className}`}>{children}</span>;
}

export function Button({
  children,
  onClick,
  disabled,
  tone = 'quiet',
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  tone?: 'quiet' | 'loud';
  className?: string;
}) {
  const base =
    'px-4 py-2 text-xs smallcaps uppercase transition-colors disabled:opacity-30 disabled:cursor-not-allowed';
  const skin =
    tone === 'loud'
      ? 'bg-[var(--accent)] text-[var(--page)] hover:brightness-110'
      : 'border border-current/30 hover:border-current/70';
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${base} ${skin} ${className}`}>
      {children}
    </button>
  );
}

/** A thing in a room that can be looked at. */
export function Thing({
  name,
  looked,
  carries,
  onClick,
  foreign,
}: {
  name: string;
  looked: boolean;
  carries: boolean;
  onClick: () => void;
  foreign?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'group block w-full text-left py-2 pl-5 pr-3 -ml-5 border-l-2 transition-all',
        foreign
          ? 'border-[var(--accent)] bg-[var(--accent)]/[0.07]'
          : looked
            ? 'border-current/20'
            : 'border-transparent hover:border-current/40',
      ].join(' ')}
    >
      <span className={looked && !carries ? 'opacity-50' : ''}>{name}</span>
      {carries ? <span className="ml-2 text-[var(--accent)]">&#8226;</span> : null}
      {foreign ? (
        <span className="ml-2 text-[0.6rem] smallcaps uppercase text-[var(--accent)]">
          out of place
        </span>
      ) : null}
    </button>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`border border-current/15 bg-current/[0.03] p-5 ${className}`}>{children}</div>
  );
}
