import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import AddEmployee from './pages/AddEmployee'
import EmployeeList from './pages/EmployeeList'

export default function App() {
  return (
    <>
      <header className="app-header">
        <div className="container header-content">
          <span className="brand">Employee Dashboard</span>
          <nav>
            <NavLink to="/employees" end>
              Employees
            </NavLink>
            <NavLink to="/employees/add">Add Employee</NavLink>
          </nav>
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/employees" element={<EmployeeList />} />
          <Route path="/employees/add" element={<AddEmployee />} />
          <Route path="*" element={<Navigate to="/employees" replace />} />
        </Routes>
      </main>
    </>
  )
}
