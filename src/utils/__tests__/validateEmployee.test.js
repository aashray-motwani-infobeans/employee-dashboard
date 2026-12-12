import validateEmployee from '../validateEmployee'

const validValues = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  age: '30',
  gender: 'male',
  phone: '1234567890',
  department: 'Engineering',
}

describe('validateEmployee', () => {
  it('returns no errors for valid values', () => {
    expect(validateEmployee(validValues)).toEqual({})
  })

  it('requires all fields', () => {
    const errors = validateEmployee({
      firstName: ' ',
      lastName: '',
      email: '',
      age: '',
      gender: '',
      phone: '',
      department: '',
    })
    expect(Object.keys(errors)).toEqual(['firstName', 'lastName', 'email', 'age', 'gender', 'phone', 'department'])
  })

  it('validates email, age and phone formats', () => {
    const errors = validateEmployee({ ...validValues, email: 'john@', age: '12.5', phone: 'abc' })
    expect(errors.email).toBe('Enter a valid email address')
    expect(errors.age).toBe('Age must be a whole number between 18 and 100')
    expect(errors.phone).toBe('Enter a valid phone number')
  })

  it('rejects an email that already exists', () => {
    const errors = validateEmployee({ ...validValues, email: 'John.Doe@example.com' }, ['john.doe@example.com'])
    expect(errors.email).toBe('An employee with this email already exists')
  })
})
