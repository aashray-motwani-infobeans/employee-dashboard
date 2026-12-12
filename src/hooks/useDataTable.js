import { useMemo, useState } from 'react'
import useDebounce from './useDebounce'
import { filterRows, sortRows } from '../utils/table'

const initialSort = { key: null, direction: 'asc' }

export default function useDataTable(rows, columns, pageSize = 10) {
  const [search, setSearchValue] = useState('')
  const [filters, setFilters] = useState({})
  const [sort, setSort] = useState(initialSort)
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebounce(search, 300)

  const filteredRows = useMemo(
    () => sortRows(filterRows(rows, columns, debouncedSearch, filters), columns, sort),
    [rows, columns, debouncedSearch, filters, sort],
  )

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const setSearch = (value) => {
    setSearchValue(value)
    setPage(1)
  }

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const toggleSort = (key) => {
    setSort((prev) => {
      if (prev.key !== key) return { key, direction: 'asc' }
      if (prev.direction === 'asc') return { key, direction: 'desc' }
      return initialSort
    })
  }

  const resetFilters = () => {
    setSearchValue('')
    setFilters({})
    setSort(initialSort)
    setPage(1)
  }

  const hasActiveFilters = Boolean(search) || Object.values(filters).some(Boolean) || sort.key !== null

  return {
    search,
    setSearch,
    filters,
    setFilter,
    sort,
    toggleSort,
    page: currentPage,
    setPage,
    pageSize,
    totalPages,
    pageRows,
    totalCount: filteredRows.length,
    hasActiveFilters,
    resetFilters,
  }
}
