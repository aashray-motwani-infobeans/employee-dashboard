import { getCellValue } from '../../utils/table'
import './DataTable.css'

const sortIcon = (sort, key) => {
  if (sort.key !== key) return '↕'
  return sort.direction === 'asc' ? '↑' : '↓'
}

export default function DataTable({
  columns,
  rows,
  sort,
  onSort,
  filters,
  onFilterChange,
  rowKey = 'id',
  emptyMessage = 'No records found',
}) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} aria-sort={sort.key === column.key ? `${sort.direction}ending` : 'none'}>
                <button type="button" className="sort-button" onClick={() => onSort(column.key)}>
                  {column.label}
                  <span className={sort.key === column.key ? 'sort-icon active' : 'sort-icon'}>
                    {sortIcon(sort, column.key)}
                  </span>
                </button>
              </th>
            ))}
          </tr>
          <tr className="filter-row">
            {columns.map((column) => (
              <th key={column.key}>
                {column.filterType === 'select' ? (
                  <select
                    aria-label={`Filter by ${column.label}`}
                    value={filters[column.key] ?? ''}
                    onChange={(e) => onFilterChange(column.key, e.target.value)}
                  >
                    <option value="">All</option>
                    {column.options.map((option) => (
                      <option key={option.value ?? option} value={option.value ?? option}>
                        {option.label ?? option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    aria-label={`Filter by ${column.label}`}
                    placeholder="Filter"
                    value={filters[column.key] ?? ''}
                    onChange={(e) => onFilterChange(column.key, e.target.value)}
                  />
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="empty-cell">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row[rowKey]}>
                {columns.map((column) => (
                  <td key={column.key}>{column.render ? column.render(row) : getCellValue(row, column)}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
