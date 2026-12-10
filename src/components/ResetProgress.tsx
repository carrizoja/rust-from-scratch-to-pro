import { useEffect, useRef, useState } from 'react';
import { resetProgress } from '../domain/progress.ts';
import { notifyProgressChanged, progressStorage } from '../lib/course-progress.ts';

// The "Start over" section and its confirmation dialog, as the legacy map
// script rendered them. The section stays hidden until the island mounts
// (as the legacy script unhid it after the first render); confirming clears
// saved progress through the shared storage and every island refreshes.
export default function ResetProgress() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [visible, setVisible] = useState(false);
  const [statusText, setStatusText] = useState('');

  useEffect(() => {
    setVisible(true);
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (resetProgress(progressStorage, dialog.returnValue === 'reset')) {
      notifyProgressChanged();
      setStatusText('Progress reset. No lessons are completed.');
    }
    dialog.returnValue = '';
  };

  return (
    <>
      <section className="reset" aria-labelledby="reset-heading" hidden={!visible}>
        <h2 id="reset-heading">Start over</h2>
        <p>Reset clears every completed question, exercise and saved code draft on this device.</p>
        <button type="button" className="button button-danger-outline" onClick={() => dialogRef.current?.showModal()}>
          Reset progress
        </button>
        <p id="reset-status" role="status">
          {statusText}
        </p>
      </section>
      <dialog id="reset-dialog" aria-labelledby="reset-dialog-title" ref={dialogRef} onClose={handleClose}>
        <h1 id="reset-dialog-title">Reset all progress?</h1>
        <p>This clears all completed lessons and saved code drafts. It cannot be undone.</p>
        <form method="dialog" className="dialog-actions">
          <button value="cancel" className="button button-quiet" autoFocus>
            Cancel
          </button>
          <button value="reset" className="button button-danger">
            Reset progress
          </button>
        </form>
      </dialog>
    </>
  );
}
