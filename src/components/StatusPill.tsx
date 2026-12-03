import { STATUS_LABEL, type Status } from "../lib/domain.ts";

export function StatusMark({ status }: { status: Status }) {
  if (status === "apta") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="mark">
        <circle cx="8" cy="8" r="6" />
      </svg>
    );
  }
  if (status === "marginal") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="mark">
        <path d="M8 1.5 14.5 8 8 14.5 1.5 8 Z" />
      </svg>
    );
  }
  if (status === "no_apta") {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" className="mark">
        <rect x="2.5" y="2.5" width="11" height="11" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="mark">
      <circle cx="8" cy="8" r="6" fill="none" strokeDasharray="2.4 2" />
    </svg>
  );
}

export function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`pill pill-${status}`}>
      <StatusMark status={status} />
      {STATUS_LABEL[status]}
    </span>
  );
}
