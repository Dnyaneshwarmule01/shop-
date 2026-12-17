import { Menu, LogOut, Bell } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useInventory } from '../../context/InventoryContext';
import { useShopProfile } from '../../context/ShopProfileContext';
import { Button } from '../../components/ui/Button';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { isLowOrOutOfStock } from '../../features/inventory';
import { NAV_ITEMS } from './navItems';
import shopLogo from '../../assets/images/shop-logo.svg';

function getInitials(name = 'Admin') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { products } = useInventory();
  const { shopProfile } = useShopProfile();
  const { pathname } = useLocation();

  const currentNav =
    NAV_ITEMS.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to))) ||
    NAV_ITEMS[0];

  const lowStockCount = products.filter((item) => isLowOrOutOfStock(item)).length;
  const initials = getInitials(user?.name || 'Shop Admin');

  return (
    <header className="sticky top-0 z-20 shrink-0 border-b border-slate-200 bg-white/95 text-slate-900 shadow-xs backdrop-blur lg:shadow-none">
      <div className="flex h-16 items-center justify-between px-3 sm:px-6">
        {/* Left: Mobile Brand & Active Section / Desktop Workspace Label */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
            <img
              src={shopLogo}
              alt={shopProfile.name}
              className="h-9 w-9 shrink-0 rounded-xl border border-slate-200 bg-white p-0.5 shadow-xs"
            />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                {shopProfile.name}
              </p>
              <p className="truncate text-[11px] font-medium text-blue-600">
                {currentNav.label}
              </p>
            </div>
          </div>

          <div className="hidden text-sm font-medium text-slate-500 lg:block">
            Store Operations Workspace
          </div>
        </div>

        {/* Right: Low-Stock Alert Bell + User Avatar + Logout */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            to={ROUTE_PATHS.INVENTORY}
            className="relative rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            title={
              lowStockCount > 0
                ? `${lowStockCount} low or out-of-stock item(s)`
                : 'Inventory stocked'
            }
            aria-label="View inventory alerts"
          >
            <Bell className="h-4 w-4" />
            {lowStockCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-slate-900 ring-2 ring-white">
                {lowStockCount}
              </span>
            )}
          </Link>

          <Link
            to={ROUTE_PATHS.ADMIN_PROFILE}
            className="flex items-center gap-2 rounded-xl p-1 transition-colors hover:bg-slate-50"
            aria-label="View admin profile"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700 ring-1 ring-blue-200"
              title={user?.name || 'Admin'}
            >
              {initials}
            </div>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-800">
                {user?.name || 'Admin'}
              </p>
              <p className="text-xs text-slate-500">
                {user?.role || 'Owner'}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={logout}
            className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>

          <div className="hidden lg:block">
            <Button variant="ghost" size="sm" onClick={logout} title="Sign out">
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
