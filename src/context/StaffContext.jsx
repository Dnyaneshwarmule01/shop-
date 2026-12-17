import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { staffService } from '../services/staffService';

const StaffContext = createContext(null);

export function StaffProvider({ children }) {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    staffService
      .getAll()
      .then((data) => {
        if (active) {
          setStaff(data);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const addEmployee = useCallback(async (employee) => {
    const created = await staffService.create(employee);
    setStaff((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateEmployee = useCallback(async (id, updates) => {
    const updated = await staffService.update(id, updates);
    setStaff((prev) => prev.map((emp) => (emp.id === id ? { ...emp, ...updated } : emp)));
    return updated;
  }, []);

  const deleteEmployee = useCallback(async (id) => {
    await staffService.remove(id);
    setStaff((prev) => prev.filter((emp) => emp.id !== id));
  }, []);

  return (
    <StaffContext.Provider
      value={{
        staff,
        loading,
        error,
        addEmployee,
        updateEmployee,
        deleteEmployee,
      }}
    >
      {children}
    </StaffContext.Provider>
  );
}

export function useStaff() {
  const context = useContext(StaffContext);
  if (!context) {
    throw new Error('useStaff must be used within a StaffProvider');
  }
  return context;
}
