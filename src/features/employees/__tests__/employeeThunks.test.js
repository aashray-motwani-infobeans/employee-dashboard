import { createStore } from '../../../app/store'
import * as employeeService from '../../../services/employeeService'
import { createEmployee, fetchEmployees } from '../employeeThunks'

vi.mock('../../../services/employeeService')

describe('employee thunks', () => {
  afterEach(() => vi.resetAllMocks())

  it('fetchEmployees fills the store', async () => {
    employeeService.getEmployees.mockResolvedValue([{ id: 1, firstName: 'Emily' }])
    const store = createStore()

    await store.dispatch(fetchEmployees())

    expect(store.getState().employees.items).toHaveLength(1)
    expect(store.getState().employees.status).toBe('succeeded')
  })

  it('fetchEmployees stores the error message on failure', async () => {
    employeeService.getEmployees.mockRejectedValue({ message: 'Unable to reach the server' })
    const store = createStore()

    await store.dispatch(fetchEmployees())

    expect(store.getState().employees.status).toBe('failed')
    expect(store.getState().employees.error).toBe('Unable to reach the server')
  })

  it('createEmployee does not send a second request while one is pending', async () => {
    employeeService.addEmployee.mockResolvedValue({ id: 209, firstName: 'John' })
    const store = createStore()

    await Promise.all([
      store.dispatch(createEmployee({ firstName: 'John' })),
      store.dispatch(createEmployee({ firstName: 'John' })),
    ])

    expect(employeeService.addEmployee).toHaveBeenCalledTimes(1)
    expect(store.getState().employees.added).toHaveLength(1)
  })
})
