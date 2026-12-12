import reducer, { resetAddStatus, selectAllEmployees } from '../employeeSlice'
import { createEmployee, fetchEmployees } from '../employeeThunks'

const employees = [
  { id: 1, firstName: 'Emily', lastName: 'Johnson', email: 'emily@x.com', company: { department: 'Engineering' } },
  { id: 2, firstName: 'Michael', lastName: 'Williams', email: 'michael@x.com', company: { department: 'Support' } },
]

const initialState = reducer(undefined, { type: 'init' })

describe('employeeSlice', () => {
  it('marks the GET request as loading and stores the request id', () => {
    const state = reducer(initialState, fetchEmployees.pending('req-1'))
    expect(state.status).toBe('loading')
    expect(state.currentRequestId).toBe('req-1')
  })

  it('stores employees and last refreshed time on success', () => {
    let state = reducer(initialState, fetchEmployees.pending('req-1'))
    state = reducer(state, fetchEmployees.fulfilled(employees, 'req-1'))
    expect(state.status).toBe('succeeded')
    expect(state.items).toEqual(employees)
    expect(state.lastRefreshed).not.toBeNull()
  })

  it('ignores responses from stale requests', () => {
    let state = reducer(initialState, fetchEmployees.pending('req-1'))
    state = reducer(state, fetchEmployees.pending('req-2'))
    state = reducer(state, fetchEmployees.fulfilled([employees[0]], 'req-1'))
    expect(state.items).toEqual([])
    expect(state.status).toBe('loading')
  })

  it('keeps existing data when a refresh fails', () => {
    let state = { ...initialState, items: employees, status: 'succeeded' }
    state = reducer(state, fetchEmployees.pending('req-1'))
    state = reducer(state, fetchEmployees.rejected(null, 'req-1', undefined, 'Network Error'))
    expect(state.status).toBe('failed')
    expect(state.error).toBe('Network Error')
    expect(state.items).toEqual(employees)
  })

  it('adds the created employee with a unique id', () => {
    let state = { ...initialState, items: employees }
    state = reducer(state, createEmployee.pending('req-3'))
    expect(state.addStatus).toBe('loading')

    state = reducer(state, createEmployee.fulfilled({ id: 209, firstName: 'John', email: 'john@x.com' }, 'req-3'))
    expect(state.addStatus).toBe('succeeded')
    expect(state.added[0]).toMatchObject({ id: 3, firstName: 'John' })
  })

  it('stores the POST error and can reset it', () => {
    let state = reducer(initialState, createEmployee.rejected(null, 'req-4', undefined, 'Server error'))
    expect(state.addStatus).toBe('failed')
    expect(state.addError).toBe('Server error')

    state = reducer(state, resetAddStatus())
    expect(state.addStatus).toBe('idle')
    expect(state.addError).toBeNull()
  })

  it('keeps added employees after a refresh', () => {
    const added = { id: 3, firstName: 'John', email: 'john@x.com' }
    let state = { ...initialState, added: [added] }
    state = reducer(state, fetchEmployees.pending('req-5'))
    state = reducer(state, fetchEmployees.fulfilled(employees, 'req-5'))
    expect(selectAllEmployees({ employees: state })).toEqual([added, ...employees])
  })
})
