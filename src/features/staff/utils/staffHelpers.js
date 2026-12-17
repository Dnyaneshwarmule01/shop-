import { STAFF_STATUS } from '../../../constants/status';
import {
  isNonNegativeNumber,
  isRequired,
  isValidEmail,
  isValidPhone,
} from '../../../utils/validators';

/**
 * Generates the next sequential Employee ID (e.g., EMP-004).
 */
export function generateEmployeeId(staffList = []) {
  const maxNum = staffList.reduce((max, emp) => {
    const match = String(emp.id || '').match(/EMP-(\d+)/i);
    const num = match ? Number(match[1]) : 0;
    return num > max ? num : max;
  }, 0);

  return `EMP-${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Validates employee add/edit form fields and returns an errors map.
 */
export function validateStaffForm(values, existingStaff = [], editingId = null) {
  const errors = {};
  const trimmedId = String(values.id ?? '').trim();

  if (!isRequired(trimmedId)) {
    errors.id = 'Employee ID is required.';
  } else {
    const duplicate = existingStaff.some(
      (emp) => emp.id.toLowerCase() === trimmedId.toLowerCase() && emp.id !== editingId
    );
    if (duplicate) {
      errors.id = 'This Employee ID already exists.';
    }
  }

  if (!isRequired(values.name)) {
    errors.name = 'Employee name is required.';
  }

  if (!isRequired(values.phone) || !isValidPhone(values.phone)) {
    errors.phone = 'Enter a valid phone number (7-15 digits).';
  }

  if (isRequired(values.email) && !isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!isRequired(values.designation)) {
    errors.designation = 'Job designation is required.';
  }

  if (!isRequired(values.joiningDate)) {
    errors.joiningDate = 'Joining date is required.';
  }

  if (!isNonNegativeNumber(values.salary)) {
    errors.salary = 'Salary must be 0 or greater.';
  }

  if (![STAFF_STATUS.ACTIVE, STAFF_STATUS.INACTIVE].includes(values.status)) {
    errors.status = 'Select a valid status.';
  }

  return errors;
}
