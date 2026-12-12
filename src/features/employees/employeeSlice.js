import { createSelector, createSlice } from '@reduxjs/toolkit'
import { createEmployee, fetchEmployees } from './employeeThunks'

const initialState = {
  items: [],
  added: [],
  status: 'idle',
  error: null,
  lastRefreshed: null,
  currentRequestId: null,
  addStatus: 'idle',
  addError: null,
}

const employeeSlice = createSlice({
  name: 'employees',
  initialState,
  reducers: {
    resetAddStatus(state) {
      state.addStatus = 'idle'
      state.addError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state, action) => {
        state.status = 'loading'
        state.currentRequestId = action.meta.requestId
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return
        state.status = 'succeeded'
        state.items = action.payload
        state.error = null
        state.lastRefreshed = new Date().toISOString()
        state.currentRequestId = null
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return
        state.currentRequestId = null
        if (action.meta.aborted) {
          state.status = state.items.length ? 'succeeded' : 'idle'
          return
        }
        state.status = 'failed'
        state.error = action.payload ?? action.error.message
      })
      .addCase(createEmployee.pending, (state) => {
        state.addStatus = 'loading'
        state.addError = null
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        const ids = [...state.items, ...state.added].map((employee) => employee.id)
        const id = Math.max(0, ...ids) + 1
        state.added.unshift({ ...action.payload, id })
        state.addStatus = 'succeeded'
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.addStatus = 'failed'
        state.addError = action.payload ?? action.error.message
      })
  },
})

export const { resetAddStatus } = employeeSlice.actions

export const selectEmployeeState = (state) => state.employees

export const selectAllEmployees = createSelector(
  [(state) => state.employees.added, (state) => state.employees.items],
  (added, items) => [...added, ...items],
)

export default employeeSlice.reducer
