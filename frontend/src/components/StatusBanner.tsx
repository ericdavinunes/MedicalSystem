interface StatusBannerProps {
  type: 'success' | 'error' | 'info';
  message: string;
}

export function StatusBanner({ type, message }: StatusBannerProps) {
  return <div className={`status-banner status-banner--${type}`}>{message}</div>;
}
