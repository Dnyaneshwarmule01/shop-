import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { formatCurrency, formatDate } from '../../../utils/formatters';

export function StaffDetailModal({ isOpen, onClose, employee, onEdit }) {
  if (!employee) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Employee Details" maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-medium text-slate-500">{employee.id}</p>
            <h4 className="text-lg font-semibold text-slate-900">{employee.name}</h4>
            <p className="text-sm text-slate-600">{employee.designation}</p>
          </div>
          <StatusBadge status={employee.status} />
        </div>

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Phone</dt>
            <dd className="mt-1 font-medium text-slate-900">{employee.phone}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Joining Date</dt>
            <dd className="mt-1 font-medium text-slate-900">{formatDate(employee.joiningDate)}</dd>
          </div>
          <div className="col-span-2 rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Email</dt>
            <dd className="mt-1 font-medium text-slate-900">{employee.email || 'Not provided'}</dd>
          </div>
          <div className="col-span-2 rounded-lg bg-slate-50 p-3">
            <dt className="text-xs text-slate-500">Monthly Salary</dt>
            <dd className="mt-1 text-base font-semibold text-slate-900">
              {formatCurrency(employee.salary)}
            </dd>
          </div>
        </dl>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={() => {
              onClose();
              onEdit(employee);
            }}
          >
            Edit Employee
          </Button>
        </div>
      </div>
    </Modal>
  );
}
