import { wordmark } from "@/lib/booth/wordmark";
type Props = {
  title?: string;
  current?: number;
  frames?: (Blob | null)[];
};

export function BoothHeader({ title, current, frames }: Props) {
  return (
    <header>
      <svg
        className="duet-mark"
        aria-hidden="true"
        viewBox="-6 -6 60 60"
        fill="currentColor"
      >
        <g transform="rotate(30 24 24)">
          <path className="first-half" d="M24 0a24 24 0 0 0 0 48Z" />
          <path className="second-half" d="M24 0a24 24 0 0 1 0 48Z" />
        </g>
      </svg>
      {title ? (
        <h1>{title}</h1>
      ) : (
        <h1 className="wordmark">
          <span className="sr-only">Duet</span>
          <svg viewBox="0 0 182 81" aria-hidden="true" fill="currentColor">
            {wordmark.map((d) => (
              <path key={d} fillRule="evenodd" d={d} />
            ))}
          </svg>
        </h1>
      )}
      {current && frames && (
        <div className="progress">
          <p className="counter">0{current} / 04</p>
          <div className="ticks" aria-hidden="true">
            {frames.map((frame, i) => (
              <span
                key={i}
                data-filled={!!frame}
                data-current={i === current - 1}
              />
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
