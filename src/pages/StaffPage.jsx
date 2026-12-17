import { Plus, Users, UserCheck, UserX, Wallet } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Button } from '../components/ui/Button';
import { useStaff } from '../context/StaffContext';
import { useModal } from '../hooks/useModal';
import { STAFF_STATUS } from '../constants/status';
import { formatCurrency } from '../utils/formatters';
import {
  StaffFilters,
  StaffTable,
  StaffFormModal,
  StaffDetailModal,
  useStaffFilters,
} from '../features/staff';

function StaffPage() {
  const { staff, loading, addEmployee, updateEmployee, deleteEmployee } = useStaff();

  const {
    searchQuery,
    setSearchQuery,
    designationFilter,
    setDesignationFilter,
    statusFilter,
    setStatusFilter,
    filteredStaff,
    summary,
    resetFilters,
    hasActiveFilters,
  } = useStaffFilters(staff);

  const formModal = useModal();
  const detailModal = useModal();
  const deleteDialog = useModal();

  const handleSaveEmployee = async (payload) => {
    if (formModal.selectedItem) {
      await updateEmployee(formModal.selectedItem.id, payload);
    } else {
      await addEmployee(payload);
    }
  };

  const handleToggleStatus = async (employee) => {
    const nextStatus =
      employee.status === STAFF_STATUS.ACTIVE ? STAFF_STATUS.INACTIVE : STAFF_STATUS.ACTIVE;
    await updateEmployee(employee.id, { status: nextStatus });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.selectedItem) return;
    await deleteEmployee(deleteDialog.selectedItem.id);
    deleteDialog.closeModal();
  };

  return (
    <div>
      <PageHeader
        title="Staff Management"
        description="Manage employee profiles, designations, salaries, and active status."
        actions={
          <Button onClick={() => formModal.openModal(null)}>
            <Plus className="h-4 w-4" />
            Add Employee
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Staff"
          value={summary.totalStaff}
          subtitle="Registered employees"
          icon={Users}
          tone="blue"
        />
        <StatCard
          title="Active Staff"
          value={summary.activeCount}
          subtitle="Currently active"
          icon={UserCheck}
          tone="emerald"
        />
        <StatCard
          title="Inactive Staff"
          value={summary.inactiveCount}
          subtitle="Currently inactive"
          icon={UserX}
          tone="slate"
        />
        <StatCard
          title="Monthly Salary Total"
          value={formatCurrency(summary.activeSalaryTotal)}
          subtitle="Active staff combined"
          icon={Wallet}
          tone="amber"
        />
      </div>

      <StaffFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        designationFilter={designationFilter}
        onDesignationChange={setDesignationFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
      />

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading staff directory...
        </div>
      ) : (
        <StaffTable
          staff={filteredStaff}
          onView={(emp) => detailModal.openModal(emp)}
          onEdit={(emp) => formModal.openModal(emp)}
          onDelete={(emp) => deleteDialog.openModal(emp)}
          onToggleStatus={handleToggleStatus}
        />
      )}

      <StaffFormModal
        isOpen={formModal.isOpen}
        onClose={formModal.closeModal}
        initialEmployee={formModal.selectedItem}
        existingStaff={staff}
        onSave={handleSaveEmployee}
      />

      <StaffDetailModal
        isOpen={detailModal.isOpen}
        onClose={detailModal.closeModal}
        employee={detailModal.selectedItem}
        onEdit={(emp) => formModal.openModal(emp)}
      />

      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={deleteDialog.closeModal}
        onConfirm={handleConfirmDelete}
        title="Delete Employee"
        message={
          deleteDialog.selectedItem
            ? `Are you sure you want to remove "${deleteDialog.selectedItem.name}" (${deleteDialog.selectedItem.id})?`
            : 'Are you sure you want to remove this employee?'
        }
        confirmLabel="Delete"
      />
    </div>
  );
}

export default StaffPage;
