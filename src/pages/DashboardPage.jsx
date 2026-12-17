import { Package, Users, ReceiptText, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useInventory } from '../context/InventoryContext';
import { useStaff } from '../context/StaffContext';
import { useBilling } from '../context/BillingContext';
import { STAFF_STATUS } from '../constants/status';
import { ROUTE_PATHS } from '../routes/routePaths';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { getStockStatus, isLowOrOutOfStock } from '../features/inventory';

function DashboardPage() {
  const { products } = useInventory();
  const { staff } = useStaff();
  const { bills } = useBilling();

  const lowStockItems = products.filter((item) => isLowOrOutOfStock(item));
  const activeStaffCount = staff.filter((emp) => emp.status === STAFF_STATUS.ACTIVE).length;
  const totalRevenue = bills.reduce((sum, bill) => sum + (Number(bill.grandTotal) || 0), 0);
  const recentBills = bills.slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Live overview of inventory stock, staff status, and recent billing activity."
        actions={
          <Link to={ROUTE_PATHS.BILLING}>
            <Button>Create New Bill</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value={products.length}
          subtitle="Items in catalog"
          icon={Package}
          tone="blue"
        />
        <StatCard
          title="Low Stock Alerts"
          value={lowStockItems.length}
          subtitle="Needs restocking"
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          title="Active Staff"
          value={`${activeStaffCount} / ${staff.length}`}
          subtitle="Currently active"
          icon={Users}
          tone="emerald"
        />
        <StatCard
          title="Total Sales"
          value={formatCurrency(totalRevenue)}
          subtitle={`${bills.length} bill(s) recorded`}
          icon={ReceiptText}
          tone="slate"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Low & Out-of-Stock Items</h2>
            <Link
              to={ROUTE_PATHS.INVENTORY}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Manage Inventory
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {lowStockItems.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              All inventory products are sufficiently stocked.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {lowStockItems.slice(0, 5).map((item) => (
                <li key={item.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} {item.saleType === 'weight' ? 'kg' : 'pcs'} left
                      (threshold {item.lowStockThreshold} {item.saleType === 'weight' ? 'kg' : 'pcs'})
                    </p>
                  </div>
                  <StatusBadge status={getStockStatus(item)} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Bills</h2>
            <Link
              to={ROUTE_PATHS.BILL_HISTORY}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              View All Bills
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentBills.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No bills recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentBills.map((bill) => (
                <li key={bill.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">
                      {bill.billNumber} • {bill.customerName}
                    </p>
                    <p className="text-xs text-slate-500">{formatDateTime(bill.createdAt)}</p>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(bill.grandTotal)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

export default DashboardPage;
