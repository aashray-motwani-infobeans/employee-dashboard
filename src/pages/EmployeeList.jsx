import { useCallback, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import DataTable from '../components/DataTable/DataTable'
import Loader from '../components/Loader/Loader'
import Pagination from '../components/Pagination/Pagination'
import SearchBar from '../components/SearchBar/SearchBar'
import { selectAllEmployees, selectEmployeeState } from '../features/employees/employeeSlice'
import { fetchEmployees } from '../features/employees/employeeThunks'
import useDataTable from '../hooks/useDataTable'
import usePolling from '../hooks/usePolling'
import { GENDERS, POLL_INTERVAL } from '../utils/constants'

export default function EmployeeList() {
  const dispatch = useDispatch()
  const { status, error, lastRefreshed } = useSelector(selectEmployeeState)
  const employees = useSelector(selectAllEmployees)

  const loadEmployees = useCallback(() => dispatch(fetchEmployees()), [dispatch])
  usePolling(loadEmployees, POLL_INTERVAL)

  const departments = useMemo(
    () => [...new Set(employees.map((employee) => employee.company?.department).filter(Boolean))].sort(),
    [employees],
  )

  const columns = useMemo(
    () => [
      { key: 'id', label: 'Employee ID' },
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name' },
      { key: 'email', label: 'Email' },
      {
        key: 'gender',
        label: 'Gender',
        filterType: 'select',
        options: GENDERS,
        render: (row) => <span className="capitalize">{row.gender}</span>,
      },
      { key: 'age', label: 'Age' },
      { key: 'phone', label: 'Phone' },
      {
        key: 'department',
        label: 'Department',
        filterType: 'select',
        options: departments,
        getValue: (row) => row.company?.department,
      },
    ],
    [departments],
  )

  const table = useDataTable(employees, columns)

  const isInitialLoad = employees.length === 0 && (status === 'idle' || status === 'loading')
  const hasFatalError = employees.length === 0 && status === 'failed'

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Employees</h1>
          <p className="subtitle">
            {lastRefreshed ? `Last refreshed at ${new Date(lastRefreshed).toLocaleTimeString()}` : 'Not refreshed yet'}
          </p>
        </div>
        <Link to="/employees/add" className="btn btn-primary">
          + Add Employee
        </Link>
      </div>

      {isInitialLoad && <Loader text="Loading employees..." />}

      {hasFatalError && (
        <div className="error-box">
          <p>{error}</p>
          <button type="button" className="btn btn-secondary" onClick={loadEmployees}>
            Try again
          </button>
        </div>
      )}

      {employees.length > 0 && (
        <>
          {status === 'failed' && (
            <div className="warning-banner">
              Could not refresh employee data ({error}). Showing the last loaded records.
            </div>
          )}

          <div className="toolbar">
            <SearchBar value={table.search} onChange={table.setSearch} placeholder="Search employees..." />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={table.resetFilters}
              disabled={!table.hasActiveFilters}
            >
              Clear filters
            </button>
          </div>

          <DataTable
            columns={columns}
            rows={table.pageRows}
            sort={table.sort}
            onSort={table.toggleSort}
            filters={table.filters}
            onFilterChange={table.setFilter}
            emptyMessage="No employees match your search or filters."
          />

          <Pagination
            page={table.page}
            totalPages={table.totalPages}
            pageSize={table.pageSize}
            totalCount={table.totalCount}
            onPageChange={table.setPage}
          />
        </>
      )}
    </section>
  )
}
