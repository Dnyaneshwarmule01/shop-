import { STAFF_STATUS } from '../constants/status';

export const INITIAL_STAFF = [
  {
    id: 'EMP-001',
    name: 'Aarav Sharma',
    phone: '+91 98111 22334',
    email: 'aarav.sharma@apexretailmart.com',
    designation: 'Store Manager',
    joiningDate: '2024-03-15',
    salary: 42000,
    status: STAFF_STATUS.ACTIVE,
  },
  {
    id: 'EMP-002',
    name: 'Priya Nair',
    phone: '+91 98222 33445',
    email: 'priya.nair@apexretailmart.com',
    designation: 'Cashier',
    joiningDate: '2024-07-01',
    salary: 22000,
    status: STAFF_STATUS.ACTIVE,
  },
  {
    id: 'EMP-003',
    name: 'Rohan Verma',
    phone: '+91 98333 44556',
    email: 'rohan.verma@apexretailmart.com',
    designation: 'Inventory Clerk',
    joiningDate: '2025-01-10',
    salary: 19500,
    status: STAFF_STATUS.INACTIVE,
  },
];
