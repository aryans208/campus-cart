import { useState } from 'react';
import { Input, PasswordInput } from '../ui/Field';
import Button from '../ui/Button';
import { authApi } from '../../api/services';
import { getErrorMessage, getFieldErrors } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const card = 'card p-5 sm:p-7';

export default function ProfileSettings() {
  const { user, updateUser, replaceSession } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState({ name: user.name, college: user.college, phone: user.phone || '' });
  const [pErrors, setPErrors] = useState({});
  const [pLoading, setPLoading] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [wErrors, setWErrors] = useState({});
  const [wLoading, setWLoading] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setPErrors({});
    setPLoading(true);
    try {
      const d = await authApi.updateProfile(profile);
      updateUser(d.user);
      toast.success('Profile updated');
    } catch (err) {
      setPErrors({ ...getFieldErrors(err), form: getErrorMessage(err) });
    } finally { setPLoading(false); }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setWErrors({});
    setWLoading(true);
    try {
      const d = await authApi.changePassword(pw);
      replaceSession(d); // the old token is now invalid, so switch to the fresh one
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Password changed');
    } catch (err) {
      setWErrors({ ...getFieldErrors(err), form: getErrorMessage(err) });
    } finally { setWLoading(false); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={saveProfile} className={`${card} space-y-4`} noValidate>
        <div><h3 className="text-lg font-semibold">Profile details</h3><p className="mt-0.5 text-sm text-muted">Your name and college appear on your listings.</p></div>
        <Input label="Full name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} error={pErrors.name} />
        <Input label="Email" value={user.email} disabled hint="Email cannot be changed" readOnly />
        <Input label="College" value={profile.college} onChange={(e) => setProfile({ ...profile, college: e.target.value })} error={pErrors.college} />
        <Input label="Phone number" optional type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} error={pErrors.phone} hint="Enables the WhatsApp button on your listings" />
        {pErrors.form && !pErrors.name && !pErrors.college && !pErrors.phone && <p className="text-sm font-medium text-rose-600" role="alert">{pErrors.form}</p>}
        <Button type="submit" loading={pLoading}>Save changes</Button>
      </form>

      <form onSubmit={savePassword} className={`${card} space-y-4 self-start`} noValidate>
        <div><h3 className="text-lg font-semibold">Change password</h3><p className="mt-0.5 text-sm text-muted">You’ll stay logged in on this device.</p></div>
        <PasswordInput label="Current password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} error={wErrors.currentPassword} />
        <PasswordInput label="New password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} error={wErrors.newPassword} hint="At least 8 characters with a letter and a number" />
        {wErrors.form && !wErrors.newPassword && !wErrors.currentPassword && <p className="text-sm font-medium text-rose-600" role="alert">{wErrors.form}</p>}
        <Button type="submit" variant="secondary" loading={wLoading}>Update password</Button>
      </form>
    </div>
  );
}
