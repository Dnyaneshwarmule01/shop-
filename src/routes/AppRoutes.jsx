import { Routes, Route } from 'react-router-dom';
import { ROUTE_PATHS } from './routePaths';
import ProtectedRoute from './ProtectedRoute';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import InventoryPage from '../pages/InventoryPage';
import StaffPage from '../pages/StaffPage';
import BillingPage from '../pages/BillingPage';
import BillHistoryPage from '../pages/BillHistoryPage';
import AdminProfilePage from '../pages/AdminProfilePage';
import NotFoundPage from '../pages/NotFoundPage';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path={ROUTE_PATHS.DASHBOARD} element={<DashboardPage />} />
          <Route path={ROUTE_PATHS.INVENTORY} element={<InventoryPage />} />
          <Route path={ROUTE_PATHS.STAFF} element={<StaffPage />} />
          <Route path={ROUTE_PATHS.BILLING} element={<BillingPage />} />
          <Route path={ROUTE_PATHS.BILL_HISTORY} element={<BillHistoryPage />} />
          <Route path={ROUTE_PATHS.ADMIN_PROFILE} element={<AdminProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
