import type { ReactNode } from 'react';

/**
 * The shared surface of the app: one thin border, one background, 24 px of air.
 * Screen-specific classes only add layout, never a second visual layer.
 */
export function Card({
  children,
  className = '',
  pad = true,
}: {
  children: ReactNode;
  className?: string;
  pad?: boolean;
}) {
  return <div className={'card' + (pad ? ' card-pad' : '') + (className ? ' ' + className : '')}>{children}</div>;
}

export function Stat({
  label,
  value,
  hint,
  tone,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  tone?: 'good' | 'bad' | 'dim';
}) {
  return (
    <div className={'stat' + (tone ? ' ' + tone : '')}>
      <span>{label}</span>
      <b>{value}</b>
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="section-title">
      <span className="section-title-text">{children}</span>
      {right ? <span className="section-title-right">{right}</span> : null}
    </div>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  title?: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          className={option.value === value ? 'on' : ''}
          aria-pressed={option.value === value}
          title={option.title}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Hint({ children, tone }: { children: ReactNode; tone?: 'good' | 'bad' }) {
  return <p className={'note hint' + (tone ? ' ' + tone : '')}>{children}</p>;
}
