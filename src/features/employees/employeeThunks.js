import { createAsyncThunk } from '@reduxjs/toolkit'
import * as employeeService from '../../services/employeeService'

export const fetchEmployees = createAsyncThunk('employees/fetchAll', async (_, { signal, rejectWithValue }) => {
  try {
    return await employeeService.getEmployees(signal)
  } catch (error) {
    return rejectWithValue(error.message)
  }
})

export const createEmployee = createAsyncThunk(
  'employees/create',
  async (employee, { rejectWithValue }) => {
    try {
      return await employeeService.addEmployee(employee)
    } catch (error) {
      return rejectWithValue(error.message)
    }
  },
  {
    condition: (_, { getState }) => getState().employees.addStatus !== 'loading',
  },
)
