import { Outlet } from 'react-router-dom';
import { useShopProfile } from '../context/ShopProfileContext';
import shopLogo from '../assets/images/shop-logo.svg';

function AuthLayout() {
  const { shopProfile } = useShopProfile();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 py-12">
      <div className="mb-6 flex items-center gap-3">
        <img src={shopLogo} alt={shopProfile.name} className="h-10 w-10" />
        <div>
          <p className="text-lg font-bold text-slate-900">{shopProfile.name}</p>
          <p className="text-xs text-slate-500">{shopProfile.tagline}</p>
        </div>
      </div>
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  );
}

export default AuthLayout;
