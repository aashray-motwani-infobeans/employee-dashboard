import { configureStore } from '@reduxjs/toolkit'
import employeesReducer from '../features/employees/employeeSlice'

export const createStore = () =>
  configureStore({
    reducer: { employees: employeesReducer },
  })

export const store = createStore()
