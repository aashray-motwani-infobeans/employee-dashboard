import { fireEvent, render, screen } from '@testing-library/react'
import DataTable from '../DataTable'

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'gender', label: 'Gender', filterType: 'select', options: ['male', 'female'] },
]

const renderTable = (props = {}) => {
  const handlers = { onSort: vi.fn(), onFilterChange: vi.fn() }
  render(
    <DataTable
      columns={columns}
      rows={[{ id: 1, gender: 'male' }]}
      sort={{ key: null, direction: 'asc' }}
      filters={{}}
      {...handlers}
      {...props}
    />,
  )
  return handlers
}

describe('DataTable', () => {
  it('renders rows', () => {
    renderTable()
    expect(screen.getByRole('cell', { name: 'male' })).toBeInTheDocument()
  })

  it('shows the empty message when there are no rows', () => {
    renderTable({ rows: [], emptyMessage: 'Nothing here' })
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
  })

  it('calls onSort and onFilterChange', () => {
    const { onSort, onFilterChange } = renderTable()

    fireEvent.click(screen.getByRole('button', { name: /ID/ }))
    expect(onSort).toHaveBeenCalledWith('id')

    fireEvent.change(screen.getByLabelText('Filter by Gender'), { target: { value: 'female' } })
    expect(onFilterChange).toHaveBeenCalledWith('gender', 'female')
  })
})
