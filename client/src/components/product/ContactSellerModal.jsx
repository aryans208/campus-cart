import { useEffect, useState } from 'react';
import { Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Avatar, Skeleton } from '../ui/Feedback';
import { productApi } from '../../api/services';
import { getErrorMessage } from '../../api/axios';

// Contact details are fetched from the server only when the buyer clicks, and only if the server allows it
export default function ContactSellerModal({ open, onClose, productId }) {
  const [state, setState] = useState({ loading: true, contact: null, error: '' });

  useEffect(() => {
    if (!open) return;
    setState({ loading: true, contact: null, error: '' });
    productApi.contact(productId)
      .then((d) => setState({ loading: false, contact: d.contact, error: '' }))
      .catch((err) => setState({ loading: false, contact: null, error: getErrorMessage(err) }));
  }, [open, productId]);

  const { loading, contact, error } = state;
  return (
    <Modal open={open} onClose={onClose} title="Contact seller" description="Arrange a time and place to meet on campus.">
      {loading && (
        <div className="space-y-3" aria-busy="true">
          <div className="flex items-center gap-3"><Skeleton className="h-10 w-10 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-1/3" /></div></div>
          <Skeleton className="h-12 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      )}
      {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700" role="alert">{error}</p>}
      {contact && (
        <div className="animate-fade-in space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-ink-50 p-3">
            <Avatar name={contact.sellerName} />
            <div><p className="font-semibold text-ink-900">{contact.sellerName}</p><p className="text-sm text-muted">{contact.college}</p></div>
          </div>
          <div className="space-y-2.5">
            {contact.whatsappUrl && (
              <Button variant="whatsapp" size="lg" className="w-full" href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
              </Button>
            )}
            <Button variant="secondary" size="lg" className="w-full" href={`mailto:${contact.email}?subject=${encodeURIComponent(contact.emailSubject)}`}>
              <Mail className="h-5 w-5" /> Send an email
            </Button>
          </div>
          {!contact.whatsappUrl && <p className="text-xs text-muted">This seller hasn&apos;t added a phone number, so email is the way to reach them.</p>}
          <p className="flex gap-2.5 rounded-xl bg-mint p-3.5 text-xs leading-relaxed text-brand-900"><ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" /> Meet in a public place on campus and check the item before paying. Never pay in advance.</p>
        </div>
      )}
    </Modal>
  );
}
