import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export default function AdminEmptyState({
  icon: Icon = Inbox,
  title,
  description,
  isError = false,
  onRetry,
}) {
  return (
    <div
      className="surface-card admin-empty-card"
      role={isError ? 'alert' : undefined}
    >
      <div className={`admin-empty-icon ${isError ? 'error' : ''}`}>
        {isError ? <AlertTriangle size={24} /> : <Icon size={24} />}
      </div>
      <h3 className="display-heading" style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>
        {title}
      </h3>
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '46ch', marginInline: 'auto' }}>
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          className="btn btn-secondary"
          style={{ marginTop: '1.15rem' }}
          onClick={onRetry}
        >
          <RefreshCw size={15} />
          <span>Retry Connection</span>
        </button>
      )}
    </div>
  );
}
