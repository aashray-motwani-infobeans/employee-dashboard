import api from './api'

const FIELDS = 'firstName,lastName,email,gender,age,phone,company'

export const getEmployees = async (signal) => {
  const { data } = await api.get('/users', {
    params: { limit: 0, select: FIELDS },
    signal,
  })
  return data.users
}

export const addEmployee = async (employee) => {
  const { data } = await api.post('/users/add', employee)
  return data
}
