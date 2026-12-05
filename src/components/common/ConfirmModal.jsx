import Modal from './Modal.jsx';

export default function ConfirmModal({ title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="mt-2 text-navy-500">{message}</p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} data-autofocus className="btn-secondary">Cancel</button>
        <button type="button" onClick={onConfirm} className="btn-danger">{confirmLabel}</button>
      </div>
    </Modal>
  );
}
