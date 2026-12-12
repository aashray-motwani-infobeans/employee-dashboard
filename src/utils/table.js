export const getCellValue = (row, column) => (column.getValue ? column.getValue(row) : row[column.key])

const normalize = (value) => String(value ?? '').toLowerCase()

export const filterRows = (rows, columns, search, filters) => {
  const term = normalize(search.trim())
  const activeFilters = columns.filter((column) => filters[column.key])

  return rows.filter((row) => {
    const matchesSearch = !term || columns.some((column) => normalize(getCellValue(row, column)).includes(term))

    const matchesFilters = activeFilters.every((column) => {
      const value = normalize(getCellValue(row, column))
      const filter = normalize(filters[column.key])
      return column.filterType === 'select' ? value === filter : value.includes(filter)
    })

    return matchesSearch && matchesFilters
  })
}

export const sortRows = (rows, columns, sort) => {
  const column = columns.find((col) => col.key === sort.key)
  if (!column) return rows

  const direction = sort.direction === 'asc' ? 1 : -1

  return [...rows].sort((a, b) => {
    const first = getCellValue(a, column)
    const second = getCellValue(b, column)

    if (typeof first === 'number' && typeof second === 'number') {
      return (first - second) * direction
    }
    return String(first ?? '').localeCompare(String(second ?? '')) * direction
  })
}
