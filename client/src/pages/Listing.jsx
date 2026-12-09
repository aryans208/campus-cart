import { useNavigate, useParams } from 'react-router-dom';
import { Camera, IndianRupee, FileText, MapPin, Tag, Pencil } from 'lucide-react';
import ProductForm from '../components/product/ProductForm';
import PageHeader from '../components/ui/PageHeader';
import { ErrorState, Skeleton } from '../components/ui/Feedback';
import Button from '../components/ui/Button';
import { productApi } from '../api/services';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const TIPS = [
  { icon: Camera, title: 'Use daylight photos', text: 'Shoot near a window, show the whole item and any wear up close.' },
  { icon: IndianRupee, title: 'Price it to move', text: 'Around half the shop price sells fast for most used items.' },
  { icon: FileText, title: 'Say what’s included', text: 'Charger, cover, edition, accessories: buyers will ask anyway.' },
  { icon: MapPin, title: 'Pick an easy meeting spot', text: 'Library, canteen or main gate. Somewhere public and busy.' },
];

const Shell = ({ title, subtitle, icon, children }) => (
  <>
    <PageHeader icon={icon} title={title} subtitle={subtitle} />
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_300px]">
      <div className="card p-5 sm:p-8">{children}</div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-card bg-ink-900 p-6 text-white">
          <h2 className="text-lg font-semibold text-white">Tips for selling faster</h2>
          <ul className="mt-5 space-y-5">
            {TIPS.map(({ icon: Icon, title: t, text }) => (
              <li key={t} className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-brand-300"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                <div><p className="text-sm font-semibold">{t}</p><p className="mt-0.5 text-xs leading-relaxed text-ink-300">{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  </>
);

export function CreateListing() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  return (
    <Shell icon={Tag} title="Sell an item" subtitle="Clear photos and an honest description help your listing sell faster.">
      <ProductForm
        defaultCollege={user.college} submitLabel="Publish listing"
        onSubmit={async (fd, onProgress) => {
          const { product } = await productApi.create(fd, onProgress);
          toast.success('Your listing is live!');
          navigate(`/products/${product._id}`);
        }}
      />
    </Shell>
  );
}

export function EditListing() {
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => productApi.get(id), [id]);

  if (loading) return <Shell icon={Pencil} title="Edit listing" subtitle="Loading your listing"><div className="space-y-4"><Skeleton className="h-28 w-full" /><Skeleton className="h-12 w-full" /><Skeleton className="h-32 w-full" /></div></Shell>;
  if (error) return <div className="container-page py-12"><ErrorState message={error} onRetry={reload} /></div>;
  if (!data.product.isOwner) {
    return (
      <div className="container-page py-12"><ErrorState title="You can’t edit this listing" message="Only the student who posted a listing can edit it." /><div className="mt-5 text-center"><Button to={`/products/${id}`} variant="secondary">Back to listing</Button></div></div>
    );
  }
  return (
    <Shell icon={Pencil} title="Edit listing" subtitle="Update details, add photos or remove old ones.">
      <ProductForm
        initial={data.product} submitLabel="Save changes"
        onSubmit={async (fd, onProgress) => {
          await productApi.update(id, fd, onProgress);
          toast.success('Listing updated');
          navigate(`/products/${id}`);
        }}
      />
    </Shell>
  );
}
