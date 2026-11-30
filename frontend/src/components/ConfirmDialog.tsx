interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-overlay/50 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-5 shadow-xl">
        <h2 className="text-base font-semibold text-fg">{title}</h2>
        {description && <p className="mt-2 text-sm text-fg-muted">{description}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-fg-muted hover:bg-surface-hover disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${
              destructive ? 'bg-danger text-danger-fg hover:bg-danger-hover' : 'bg-accent text-accent-fg hover:bg-accent-hover'
            }`}
          >
            {isLoading ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
