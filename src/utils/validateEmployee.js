const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^\+?[\d\s()-]{7,20}$/

export default function validateEmployee(values, existingEmails = []) {
  const errors = {}
  const email = values.email.trim().toLowerCase()

  if (!values.firstName.trim()) errors.firstName = 'First name is required'
  if (!values.lastName.trim()) errors.lastName = 'Last name is required'

  if (!email) {
    errors.email = 'Email is required'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address'
  } else if (existingEmails.includes(email)) {
    errors.email = 'An employee with this email already exists'
  }

  const age = Number(values.age)
  if (values.age === '') {
    errors.age = 'Age is required'
  } else if (!Number.isInteger(age) || age < 18 || age > 100) {
    errors.age = 'Age must be a whole number between 18 and 100'
  }

  if (!values.gender) errors.gender = 'Please select a gender'

  if (!values.phone.trim()) {
    errors.phone = 'Phone is required'
  } else if (!PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = 'Enter a valid phone number'
  }

  if (!values.department) errors.department = 'Please select a department'

  return errors
}
