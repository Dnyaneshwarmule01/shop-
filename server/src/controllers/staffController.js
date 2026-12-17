import pool from '../config/db.js';

function formatSqlDate(value) {
  if (!value) return '';
  if (value instanceof Date) {
    return value.toISOString().split('T')[0];
  }
  return String(value).split('T')[0];
}

function mapStaffRow(row) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email || '',
    designation: row.designation,
    joiningDate: formatSqlDate(row.joining_date),
    salary: Number(row.salary),
    status: row.status,
  };
}

export async function getAllStaff(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, phone, email, designation, joining_date, salary, status
       FROM staff
       ORDER BY created_at DESC, id ASC`
    );
    res.json(rows.map(mapStaffRow));
  } catch (error) {
    next(error);
  }
}

export async function createEmployee(req, res, next) {
  try {
    const {
      id,
      name,
      phone,
      email = '',
      designation,
      joiningDate,
      salary = 0,
      status = 'Active',
    } = req.body || {};

    if (!id || !name || !phone || !designation || !joiningDate) {
      return res
        .status(400)
        .json({ message: 'id, name, phone, designation, and joiningDate are required.' });
    }

    await pool.query(
      `INSERT INTO staff (id, name, phone, email, designation, joining_date, salary, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        String(id).trim(),
        String(name).trim(),
        String(phone).trim(),
        String(email).trim(),
        String(designation).trim(),
        formatSqlDate(joiningDate),
        Number(salary),
        status,
      ]
    );

    const { rows } = await pool.query(
      `SELECT id, name, phone, email, designation, joining_date, salary, status
       FROM staff WHERE id = $1`,
      [String(id).trim()]
    );

    return res.status(201).json(mapStaffRow(rows[0]));
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Employee ID already exists.' });
    }
    return next(error);
  }
}

export async function updateEmployee(req, res, next) {
  try {
    const { id } = req.params;
    const { rows: existingRows } = await pool.query(
      `SELECT id, name, phone, email, designation, joining_date, salary, status
       FROM staff WHERE id = $1`,
      [id]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    const current = mapStaffRow(existingRows[0]);
    const body = req.body || {};
    const nextEmployee = {
      name: body.name !== undefined ? String(body.name).trim() : current.name,
      phone: body.phone !== undefined ? String(body.phone).trim() : current.phone,
      email: body.email !== undefined ? String(body.email).trim() : current.email,
      designation:
        body.designation !== undefined ? String(body.designation).trim() : current.designation,
      joiningDate:
        body.joiningDate !== undefined ? formatSqlDate(body.joiningDate) : current.joiningDate,
      salary: body.salary !== undefined ? Number(body.salary) : current.salary,
      status: body.status !== undefined ? body.status : current.status,
    };

    await pool.query(
      `UPDATE staff
       SET name = $1, phone = $2, email = $3, designation = $4, joining_date = $5,
           salary = $6, status = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8`,
      [
        nextEmployee.name,
        nextEmployee.phone,
        nextEmployee.email,
        nextEmployee.designation,
        nextEmployee.joiningDate,
        nextEmployee.salary,
        nextEmployee.status,
        id,
      ]
    );

    return res.json({ id, ...nextEmployee });
  } catch (error) {
    return next(error);
  }
}

export async function deleteEmployee(req, res, next) {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM staff WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    return res.json({ id });
  } catch (error) {
    return next(error);
  }
}
