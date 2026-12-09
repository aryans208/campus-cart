import { useState } from 'react';
import { Input, Textarea, Select } from '../ui/Field';
import Button from '../ui/Button';
import ImageUploader from './ImageUploader';
import { CATEGORY_NAMES, CONDITIONS } from '../../constants';
import { getErrorMessage, getFieldErrors } from '../../api/axios';

// Shared by "Create listing" and "Edit listing". `onSubmit(formData, setProgress)` must return a promise.
export default function ProductForm({ initial, defaultCollege = '', submitLabel, onSubmit }) {
  const [values, setValues] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    price: initial?.price ?? '',
    category: initial?.category || '',
    condition: initial?.condition || '',
    college: initial?.college || defaultCollege,
    location: initial?.location || '',
  });
  const [existing, setExisting] = useState(initial?.images || []);
  const [removed, setRemoved] = useState([]);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (values.title.trim().length < 3) e.title = 'Title must be at least 3 characters';
    if (values.description.trim().length < 10) e.description = 'Description must be at least 10 characters';
    if (values.price === '' || Number(values.price) < 0 || Number.isNaN(Number(values.price))) e.price = 'Enter a valid price';
    if (!values.category) e.category = 'Choose a category';
    if (!values.condition) e.condition = 'Choose a condition';
    if (values.college.trim().length < 2) e.college = 'College is required';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setFormError('');
    const e = validate();
    if (existing.length + files.length < 1) setImageError('Add at least one photo');
    setErrors(e);
    if (Object.keys(e).length || existing.length + files.length < 1) return;

    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => fd.append(k, typeof v === 'string' ? v.trim() : v));
    removed.forEach((img) => fd.append('removeImages', img.url));
    files.forEach((f) => fd.append('images', f.file));

    setSubmitting(true);
    setProgress(0);
    try {
      await onSubmit(fd, setProgress);
    } catch (err) {
      setErrors((prev) => ({ ...prev, ...getFieldErrors(err) }));
      setFormError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  const section = 'space-y-5 border-t border-ink-100 pt-7 first:border-t-0 first:pt-0';
  const sectionTitle = 'font-display text-lg font-semibold text-ink-900';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      <section className={section}>
        <ImageUploader
          existing={existing} files={files} error={imageError} disabled={submitting}
          onExistingChange={(next, gone) => { setExisting(next); setRemoved((r) => [...r, gone]); setImageError(''); }}
          onFilesChange={setFiles} onError={setImageError}
        />
      </section>

      <section className={section}>
        <h2 className={sectionTitle}>What are you selling?</h2>
        <Input label="Title" value={values.title} onChange={set('title')} error={errors.title} placeholder="e.g. Casio fx-991EX scientific calculator" maxLength={100} />
        <Textarea label="Description" value={values.description} onChange={set('description')} error={errors.description} placeholder="Condition, age, what's included and why you're selling." maxLength={2000} hint={`${values.description.length} of 2000 characters`} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="Category" value={values.category} onChange={set('category')} error={errors.category}>
            <option value="">Choose a category</option>
            {CATEGORY_NAMES.map((c) => <option key={c}>{c}</option>)}
          </Select>
          <Select label="Condition" value={values.condition} onChange={set('condition')} error={errors.condition}>
            <option value="">Choose a condition</option>
            {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </div>
      </section>

      <section className={section}>
        <h2 className={sectionTitle}>Price and pickup</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Price (₹)" type="number" min="0" inputMode="numeric" value={values.price} onChange={set('price')} error={errors.price} placeholder="0" hint="Enter 0 to give it away free" />
          <Input label="College" value={values.college} onChange={set('college')} error={errors.college} placeholder="Your college name" />
          <Input label="Pickup location" optional value={values.location} onChange={set('location')} error={errors.location} placeholder="e.g. Hostel Block B" />
        </div>
      </section>

      {submitting && files.length > 0 && (
        <div aria-live="polite" className="rounded-2xl bg-mint p-4">
          <div className="mb-2 flex justify-between text-xs font-semibold text-brand-900"><span>{progress < 100 ? 'Uploading photos' : 'Finishing up'}</span><span>{progress}%</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-brand-600 transition-all duration-300" style={{ width: `${progress}%` }} /></div>
        </div>
      )}
      {formError && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700" role="alert">{formError}</p>}
      <div className="flex flex-col-reverse gap-3 border-t border-ink-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">Only logged-in students can see your contact details, and only when they ask.</p>
        <Button type="submit" size="lg" loading={submitting} className="w-full sm:w-auto">{submitLabel}</Button>
      </div>
    </form>
  );
}
