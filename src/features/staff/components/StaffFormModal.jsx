import { useEffect, useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { STAFF_DESIGNATIONS } from '../../../constants/designations';
import { STAFF_STATUS } from '../../../constants/status';
import { APP_CONFIG } from '../../../constants/appConfig';
import { generateEmployeeId, validateStaffForm } from '../utils/staffHelpers';

const STATUS_OPTIONS = [STAFF_STATUS.ACTIVE, STAFF_STATUS.INACTIVE];

function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

export function StaffFormModal({
  isOpen,
  onClose,
  initialEmployee,
  existingStaff = [],
  onSave,
}) {
  const [formValues, setFormValues] = useState({
    id: '',
    name: '',
    phone: '',
    email: '',
    designation: STAFF_DESIGNATIONS[0],
    joiningDate: getTodayISO(),
    salary: '',
    status: STAFF_STATUS.ACTIVE,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialEmployee);

  useEffect(() => {
    if (!isOpen) return;

    if (initialEmployee) {
      setFormValues({
        id: initialEmployee.id || '',
        name: initialEmployee.name || '',
        phone: initialEmployee.phone || '',
        email: initialEmployee.email || '',
        designation: initialEmployee.designation || STAFF_DESIGNATIONS[0],
        joiningDate: initialEmployee.joiningDate || getTodayISO(),
        salary: String(initialEmployee.salary ?? ''),
        status: initialEmployee.status || STAFF_STATUS.ACTIVE,
      });
    } else {
      setFormValues({
        id: generateEmployeeId(existingStaff),
        name: '',
        phone: '',
        email: '',
        designation: STAFF_DESIGNATIONS[0],
        joiningDate: getTodayISO(),
        salary: '',
        status: STAFF_STATUS.ACTIVE,
      });
    }
    setErrors({});
  }, [isOpen, initialEmployee, existingStaff]);

  const handleChange = (field) => (e) => {
    setFormValues((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateStaffForm(
      formValues,
      existingStaff,
      initialEmployee?.id || null
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        id: formValues.id.trim(),
        name: formValues.name.trim(),
        phone: formValues.phone.trim(),
        email: formValues.email.trim(),
        designation: formValues.designation,
        joiningDate: formValues.joiningDate,
        salary: Number(formValues.salary),
        status: formValues.status,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Employee' : 'Add New Employee'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="employee-id"
            label="Employee ID"
            placeholder="e.g., EMP-004"
            value={formValues.id}
            onChange={handleChange('id')}
            disabled={isEditing}
            error={errors.id}
          />
          <Input
            id="employee-name"
            label="Full Name"
            placeholder="e.g., Priya Nair"
            value={formValues.name}
            onChange={handleChange('name')}
            error={errors.name}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="employee-phone"
            label="Phone Number"
            placeholder="e.g., +91 98222 33445"
            value={formValues.phone}
            onChange={handleChange('phone')}
            error={errors.phone}
          />
          <Input
            id="employee-email"
            label="Email Address"
            type="email"
            placeholder="Optional"
            value={formValues.email}
            onChange={handleChange('email')}
            error={errors.email}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="employee-designation"
            label="Job Designation"
            value={formValues.designation}
            onChange={handleChange('designation')}
            options={STAFF_DESIGNATIONS}
            error={errors.designation}
          />
          <Input
            id="employee-joining-date"
            label="Joining Date"
            type="date"
            value={formValues.joiningDate}
            onChange={handleChange('joiningDate')}
            error={errors.joiningDate}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="employee-salary"
            label={`Monthly Salary (${APP_CONFIG.CURRENCY_SYMBOL})`}
            type="number"
            min="0"
            step="100"
            placeholder="0"
            value={formValues.salary}
            onChange={handleChange('salary')}
            error={errors.salary}
          />
          <Select
            id="employee-status"
            label="Status"
            value={formValues.status}
            onChange={handleChange('status')}
            options={STATUS_OPTIONS}
            error={errors.status}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Update Employee' : 'Add Employee'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
