import {
  LayoutDashboard,
  Package,
  Users,
  ReceiptText,
  History,
} from 'lucide-react';
import { ROUTE_PATHS } from '../../routes/routePaths';

export const NAV_ITEMS = [
  {
    label: 'Dashboard',
    mobileLabel: 'Home',
    to: ROUTE_PATHS.DASHBOARD,
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Inventory',
    mobileLabel: 'Inventory',
    to: ROUTE_PATHS.INVENTORY,
    icon: Package,
  },
  {
    label: 'Staff',
    mobileLabel: 'Staff',
    to: ROUTE_PATHS.STAFF,
    icon: Users,
  },
  {
    label: 'New Bill',
    mobileLabel: 'Bill',
    to: ROUTE_PATHS.BILLING,
    icon: ReceiptText,
    end: true,
  },
  {
    label: 'Bill History',
    mobileLabel: 'History',
    to: ROUTE_PATHS.BILL_HISTORY,
    icon: History,
  },
];
