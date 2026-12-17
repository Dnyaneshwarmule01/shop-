import { Eye, Pencil, Trash2, Power } from 'lucide-react';
import { Table } from '../../../components/ui/Table';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { STAFF_STATUS } from '../../../constants/status';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const COLUMNS = [
  { key: 'employee', label: 'Employee' },
  { key: 'contact', label: 'Contact Details' },
  { key: 'designation', label: 'Designation' },
  { key: 'joiningDate', label: 'Joining Date' },
  { key: 'salary', label: 'Salary' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions', className: 'text-right' },
];

export function StaffTable({ staff = [], onView, onEdit, onDelete, onToggleStatus }) {
  return (
    <Table
      columns={COLUMNS}
      data={staff}
      emptyMessage="No employees match your current search or filter criteria."
      renderMobileCard={(employee) => {
        const isActive = employee.status === STAFF_STATUS.ACTIVE;

        return (
          <div key={employee.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">{employee.name}</p>
                <p className="text-xs text-slate-500">
                  {employee.id} • {employee.designation}
                </p>
              </div>
              <StatusBadge status={employee.status} />
            </div>

            <div className="mt-3 space-y-1 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
              <p>
                <span className="text-slate-500">Phone:</span>{' '}
                <span className="font-medium text-slate-800">{employee.phone}</span>
              </p>
              {employee.email && (
                <p className="truncate">
                  <span className="text-slate-500">Email:</span> {employee.email}
                </p>
              )}
              <div className="flex flex-wrap justify-between gap-2 pt-1">
                <span>Joined: {formatDate(employee.joiningDate)}</span>
                <span className="font-semibold text-slate-900">
                  Salary: {formatCurrency(employee.salary)}
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-end gap-1 border-t border-slate-100 pt-2.5">
              <button
                type="button"
                onClick={() => onToggleStatus(employee)}
                className={`rounded-lg p-2 ${
                  isActive
                    ? 'text-emerald-600 hover:bg-emerald-50'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                }`}
                aria-label={`Toggle status for ${employee.name}`}
              >
                <Power className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onView(employee)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label={`View ${employee.name}`}
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onEdit(employee)}
                className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                aria-label={`Edit ${employee.name}`}
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(employee)}
                className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700"
                aria-label={`Delete ${employee.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      }}
      renderRow={(employee) => {
        const isActive = employee.status === STAFF_STATUS.ACTIVE;

        return (
          <tr key={employee.id} className="hover:bg-slate-50/70">
            <td className="px-4 py-3">
              <div className="font-medium text-slate-900">{employee.name}</div>
              <div className="text-xs text-slate-500">{employee.id}</div>
            </td>

            <td className="px-4 py-3">
              <div className="text-slate-800">{employee.phone}</div>
              <div className="text-xs text-slate-500">{employee.email || '—'}</div>
            </td>

            <td className="px-4 py-3 text-slate-700">{employee.designation}</td>

            <td className="px-4 py-3 text-slate-600">{formatDate(employee.joiningDate)}</td>

            <td className="px-4 py-3 font-medium text-slate-900">
              {formatCurrency(employee.salary)}
            </td>

            <td className="px-4 py-3">
              <StatusBadge status={employee.status} />
            </td>

            <td className="px-4 py-3">
              <div className="flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => onToggleStatus(employee)}
                  className={`rounded-lg p-1.5 ${
                    isActive
                      ? 'text-emerald-600 hover:bg-emerald-50'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                  }`}
                  title={isActive ? 'Mark Inactive' : 'Mark Active'}
                  aria-label={`Toggle status for ${employee.name}`}
                >
                  <Power className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onView(employee)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  title="View employee"
                  aria-label={`View ${employee.name}`}
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(employee)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                  title="Edit employee"
                  aria-label={`Edit ${employee.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(employee)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                  title="Delete employee"
                  aria-label={`Delete ${employee.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </td>
          </tr>
        );
      }}
    />
  );
}
