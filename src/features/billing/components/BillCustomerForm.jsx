import { User } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Input } from '../../../components/ui/Input';

export function BillCustomerForm({
  customerName,
  onCustomerNameChange,
  customerPhone,
  onCustomerPhoneChange,
  errors = {},
}) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center gap-2">
        <User className="h-4 w-4 text-blue-600" />
        <h2 className="text-sm font-semibold text-slate-900">Customer Details</h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="bill-customer-name"
          label="Customer Name"
          placeholder="e.g., Neha Kapoor or Walk-in Customer"
          value={customerName}
          onChange={(e) => onCustomerNameChange(e.target.value)}
          error={errors.customerName}
        />
        <Input
          id="bill-customer-phone"
          label="Customer Phone"
          placeholder="Optional (e.g., +91 99001 11223)"
          value={customerPhone}
          onChange={(e) => onCustomerPhoneChange(e.target.value)}
          error={errors.customerPhone}
        />
      </div>
    </Card>
  );
}
