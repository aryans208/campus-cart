import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Select, Textarea } from '../ui/Field';
import { productApi } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { REPORT_REASONS } from '../../constants';

export default function ReportModal({ open, onClose, productId }) {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!reason) return setError('Please choose a reason');
    setLoading(true);
    try {
      const d = await productApi.report(productId, { reason, details });
      toast.success(d.message);
      setReason(''); setDetails(''); setError('');
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Report this listing" description="Reports go to the Campus Cart admins. The seller is not told who reported.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="">Select a reason</option>
          {REPORT_REASONS.map((r) => <option key={r}>{r}</option>)}
        </Select>
        <Textarea label="Details" optional rows={3} value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} placeholder="Tell us what's wrong" />
        {error && <p className="text-sm font-medium text-rose-600" role="alert">{error}</p>}
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Submit report</Button>
        </div>
      </form>
    </Modal>
  );
}
