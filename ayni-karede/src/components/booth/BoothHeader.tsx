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
            <path
              fillRule="evenodd"
              d="M0 1H21Q44 1 44 24V57Q44 80 21 80H0ZM17 16V65H21Q27 65 27 57V24Q27 16 21 16Z"
            />
            <path d="M48 1H65V59Q65 66 70 66Q75 66 75 59V1H92V59Q92 81 70 81Q48 81 48 59Z" />
            <path d="M97 1H136V16H114V32H133V47H114V65H136V80H97Z" />
            <path d="M139 1H182V16H169V80H152V16H139Z" />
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
