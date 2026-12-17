import { useEffect, useState } from 'react';
import {
  AtSign,
  Building2,
  IdCard,
  Pencil,
  Save,
  ShieldCheck,
  Store,
  UserRound,
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import { useShopProfile } from '../context/ShopProfileContext';

function getInitials(name = 'Admin') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function createFormValues(user, shopProfile) {
  return {
    name: user?.name || '',
    email: user?.email || '',
    shopName: shopProfile.name || '',
    tagline: shopProfile.tagline || '',
    address: shopProfile.address || '',
    phone: shopProfile.phone || '',
    shopEmail: shopProfile.email || '',
    gstin: shopProfile.gstin || '',
  };
}

function ProfileDetail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-900">
          {value || 'Not provided'}
        </p>
      </div>
    </div>
  );
}

function AdminProfilePage() {
  const { user, updateProfile } = useAuth();
  const {
    shopProfile,
    loading: shopProfileLoading,
    error: shopProfileError,
    syncShopProfile,
  } = useShopProfile();
  const [formValues, setFormValues] = useState(() => createFormValues(user, shopProfile));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const name = user?.name || 'Admin';

  useEffect(() => {
    setFormValues(createFormValues(user, shopProfile));
  }, [user, shopProfile]);

  const handleChange = (field) => (event) => {
    setFormValues((current) => ({ ...current, [field]: event.target.value }));
    setError('');
    setSuccess('');
  };

  const resetForm = () => {
    setFormValues(createFormValues(user, shopProfile));
    setError('');
    setSuccess('');
  };

  const closeEditor = () => {
    if (saving) return;
    resetForm();
    setIsEditing(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const profile = {
      name: formValues.name.trim(),
      email: formValues.email.trim(),
    };
    const nextShopProfile = {
      name: formValues.shopName.trim(),
      tagline: formValues.tagline.trim(),
      address: formValues.address.trim(),
      phone: formValues.phone.trim(),
      email: formValues.shopEmail.trim(),
      gstin: formValues.gstin.trim(),
    };

    if (!profile.name || profile.name.length > 120) {
      setError('Admin name is required and must be 120 characters or fewer.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email) || profile.email.length > 150) {
      setError('Enter a valid admin email address (maximum 150 characters).');
      return;
    }
    if (!nextShopProfile.name || nextShopProfile.name.length > 150) {
      setError('Shop name is required and must be 150 characters or fewer.');
      return;
    }
    if (nextShopProfile.tagline.length > 200 || nextShopProfile.address.length > 255) {
      setError('Shop tagline or address exceeds its maximum length.');
      return;
    }
    if (nextShopProfile.phone.length > 30 || nextShopProfile.gstin.length > 30) {
      setError('Shop phone and GSTIN must be 30 characters or fewer.');
      return;
    }
    if (
      nextShopProfile.email &&
      (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextShopProfile.email) ||
        nextShopProfile.email.length > 150)
    ) {
      setError('Enter a valid shop email address (maximum 150 characters).');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await updateProfile(profile, nextShopProfile);
      if (updated.shopProfile) {
        syncShopProfile(updated.shopProfile);
      }
      setIsEditing(false);
      setSuccess('Admin and shop profile details have been updated.');
    } catch (saveError) {
      setError(saveError.message || 'Unable to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Admin Profile"
        description="View your account details and the shop information used throughout the system."
      />

      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        <Card className="h-full overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500" />
          <div className="px-5 pb-6 sm:px-7">
            <div className="-mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-blue-50 text-2xl font-bold text-blue-700 shadow-sm">
                  {getInitials(name)}
                </div>
                <div className="pb-1">
                  <h2 className="text-xl font-bold text-slate-900">{name}</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{user?.role || 'Owner'}</p>
                </div>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Signed in
              </span>
            </div>

            {success && (
              <p
                role="status"
                className="mt-5 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
              >
                {success}
              </p>
            )}

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <ProfileDetail icon={UserRound} label="Full name" value={user?.name} />
              <ProfileDetail icon={AtSign} label="Email address" value={user?.email} />
              <ProfileDetail icon={ShieldCheck} label="Account role" value={user?.role || 'Owner'} />
              <ProfileDetail icon={IdCard} label="Account ID" value={user?.id} />
            </div>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
              <Button
                variant="secondary"
                disabled={shopProfileLoading || Boolean(shopProfileError)}
                onClick={() => {
                  resetForm();
                  setIsEditing(true);
                }}
              >
                <Pencil className="h-4 w-4" />
                Edit Profile & Shop
              </Button>
            </div>
          </div>
        </Card>

        <Card className="h-full p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Managed shop</h2>
              <p className="mt-1 text-sm text-slate-500">
                These details appear in the application and on invoices.
              </p>
            </div>
          </div>

          {shopProfileError && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Unable to load saved shop details: {shopProfileError}
            </p>
          )}
          {shopProfileLoading ? (
            <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-500">
              Loading shop details...
            </p>
          ) : (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Building2 className="h-4 w-4 text-slate-400" />
                {shopProfile.name}
              </div>
              <p className="mt-2 text-sm text-slate-600">{shopProfile.tagline}</p>
              <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-slate-500">Address</dt>
                  <dd className="mt-0.5 text-slate-700">{shopProfile.address || 'Not provided'}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Phone</dt>
                  <dd className="mt-0.5 text-slate-700">{shopProfile.phone || 'Not provided'}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-xs font-medium text-slate-500">
                    <AtSign className="h-3 w-3" />
                    Shop email
                  </dt>
                  <dd className="mt-0.5 break-all text-slate-700">
                    {shopProfile.email || 'Not provided'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">GSTIN</dt>
                  <dd className="mt-0.5 text-slate-700">{shopProfile.gstin || 'Not provided'}</dd>
                </div>
              </dl>
            </div>
          )}
        </Card>
      </div>

      <Modal isOpen={isEditing} onClose={closeEditor} title="Edit Admin & Shop Profile" maxWidth="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <section className="space-y-4">
            <h4 className="text-sm font-semibold text-slate-900">Admin account</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="admin-profile-name"
                label="Admin name"
                autoComplete="name"
                maxLength={120}
                required
                value={formValues.name}
                onChange={handleChange('name')}
              />
              <Input
                id="admin-profile-email"
                label="Admin email"
                type="email"
                autoComplete="email"
                maxLength={150}
                required
                value={formValues.email}
                onChange={handleChange('email')}
              />
            </div>
          </section>

          <section className="space-y-4 border-t border-slate-100 pt-4">
            <h4 className="text-sm font-semibold text-slate-900">Shop information</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="shop-name"
                label="Shop name"
                maxLength={150}
                required
                value={formValues.shopName}
                onChange={handleChange('shopName')}
              />
              <Input
                id="shop-tagline"
                label="Tagline"
                maxLength={200}
                value={formValues.tagline}
                onChange={handleChange('tagline')}
              />
              <Input
                id="shop-phone"
                label="Shop phone"
                type="tel"
                maxLength={30}
                value={formValues.phone}
                onChange={handleChange('phone')}
              />
              <Input
                id="shop-email"
                label="Shop email"
                type="email"
                maxLength={150}
                value={formValues.shopEmail}
                onChange={handleChange('shopEmail')}
              />
              <Input
                id="shop-gstin"
                label="GSTIN"
                maxLength={30}
                value={formValues.gstin}
                onChange={handleChange('gstin')}
              />
              <div className="sm:col-span-2">
                <Input
                  id="shop-address"
                  label="Shop address"
                  maxLength={255}
                  value={formValues.address}
                  onChange={handleChange('address')}
                />
              </div>
            </div>
          </section>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={closeEditor} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default AdminProfilePage;
