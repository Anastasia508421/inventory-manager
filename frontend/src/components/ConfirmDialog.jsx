
import { useEffect, useRef } from 'react';
import { FiTrash2 } from 'react-icons/fi';

const ConfirmDialog = ({
  itemName,
  onConfirm,
  onCancel,
  deleting,
  error,
}) => {
  const dialogRef = useRef(null);

  // deschidem fereastra de confirmare
  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  // gestionam inchiderea cu tasta escape
  const handleCancel = (e) => {
    e.preventDefault();

    if (!deleting) {
      onCancel();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleCancel}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-6 shadow-xl backdrop:bg-slate-900/50"
    >
      {/* pictograma de avertizare */}
      <div className="mb-4 w-fit rounded-full bg-red-100 p-4 text-red-600">
        <FiTrash2 className="text-2xl" />
      </div>

      <h2
        id="dialog-title"
        className="text-xl font-bold text-slate-800"
      >
        Șterge obiectul
      </h2>

      <p id="dialog-description" className="mt-3 text-slate-600">
        Ești sigură că dorești să ștergi obiectul{' '}
        <strong>{itemName}</strong> din inventar?
      </p>

      <p className="mt-2 text-sm text-slate-500">
        Această acțiune nu poate fi anulată.
      </p>

      {/* mesajul de eroare */}
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-100 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* butoanele de confirmare */}
      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={deleting}
          autoFocus
          className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
        >
          Anulează
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={deleting}
          className="flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          <FiTrash2 />

          {deleting ? 'Se șterge...' : 'Șterge obiectul'}
        </button>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
