function StatusBanner({ error, success, onDismiss }) {
  if (!error && !success) return null;

  return (
    <div className="status-banners">
      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          {onDismiss && (
            <button
              type="button"
              className="alert-close"
              onClick={() => onDismiss("error")}
              aria-label="Dismiss error"
            >
              ×
            </button>
          )}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          <span>{success}</span>
          {onDismiss && (
            <button
              type="button"
              className="alert-close"
              onClick={() => onDismiss("success")}
              aria-label="Dismiss message"
            >
              ×
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default StatusBanner;
