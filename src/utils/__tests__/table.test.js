import { filterRows, sortRows } from '../table'

const columns = [
  { key: 'firstName', label: 'First Name' },
  { key: 'age', label: 'Age' },
  { key: 'gender', label: 'Gender', filterType: 'select' },
  { key: 'department', label: 'Department', filterType: 'select', getValue: (row) => row.company.department },
]

const rows = [
  { id: 1, firstName: 'Emily', age: 28, gender: 'female', company: { department: 'Engineering' } },
  { id: 2, firstName: 'Michael', age: 35, gender: 'male', company: { department: 'Support' } },
  { id: 3, firstName: 'Sophia', age: 9, gender: 'female', company: { department: 'Support' } },
]

describe('filterRows', () => {
  it('searches across all columns, case-insensitively', () => {
    expect(filterRows(rows, columns, 'SUPPORT', {}).map((r) => r.id)).toEqual([2, 3])
    expect(filterRows(rows, columns, 'emi', {}).map((r) => r.id)).toEqual([1])
  })

  it('applies exact match for select filters and partial match for text filters', () => {
    expect(filterRows(rows, columns, '', { gender: 'male' }).map((r) => r.id)).toEqual([2])
    expect(filterRows(rows, columns, '', { firstName: 'ph' }).map((r) => r.id)).toEqual([3])
  })

  it('combines search and filters', () => {
    expect(filterRows(rows, columns, 'support', { gender: 'female' }).map((r) => r.id)).toEqual([3])
  })
})

describe('sortRows', () => {
  it('sorts numbers numerically', () => {
    expect(sortRows(rows, columns, { key: 'age', direction: 'asc' }).map((r) => r.age)).toEqual([9, 28, 35])
  })

  it('sorts strings in both directions', () => {
    expect(sortRows(rows, columns, { key: 'firstName', direction: 'desc' }).map((r) => r.id)).toEqual([3, 2, 1])
  })

  it('returns rows unchanged when no sort is set', () => {
    expect(sortRows(rows, columns, { key: null, direction: 'asc' })).toBe(rows)
  })
})
