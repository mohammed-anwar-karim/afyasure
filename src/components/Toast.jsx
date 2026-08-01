export default function Toast({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="toast" role="alert">
      <span>{message}</span>
      <button type="button" className="toast-dismiss" onClick={onDismiss} aria-label="Dismiss">
        ✕
      </button>
    </div>
  );
}
