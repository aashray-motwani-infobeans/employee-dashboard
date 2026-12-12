import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog/ConfirmDialog'
import FormField from '../components/FormField/FormField'
import Notification from '../components/Notification/Notification'
import { resetAddStatus, selectAllEmployees, selectEmployeeState } from '../features/employees/employeeSlice'
import { createEmployee } from '../features/employees/employeeThunks'
import { DEPARTMENTS, GENDERS } from '../utils/constants'
import validateEmployee from '../utils/validateEmployee'

const initialValues = {
  firstName: '',
  lastName: '',
  email: '',
  age: '',
  gender: '',
  phone: '',
  department: '',
}

const toPayload = (values) => ({
  firstName: values.firstName.trim(),
  lastName: values.lastName.trim(),
  email: values.email.trim(),
  age: Number(values.age),
  gender: values.gender,
  phone: values.phone.trim(),
  company: { department: values.department },
})

export default function AddEmployee() {
  const dispatch = useDispatch()
  const { addStatus } = useSelector(selectEmployeeState)
  const employees = useSelector(selectAllEmployees)

  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [notification, setNotification] = useState(null)
  const [showResetDialog, setShowResetDialog] = useState(false)

  const isSubmitting = addStatus === 'loading'
  const isDirty = Object.keys(initialValues).some((key) => values[key] !== initialValues[key])

  const existingEmails = useMemo(() => employees.map((employee) => employee.email.toLowerCase()), [employees])

  useEffect(() => {
    return () => dispatch(resetAddStatus())
  }, [dispatch])

  const closeNotification = useCallback(() => setNotification(null), [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const resetForm = () => {
    setValues(initialValues)
    setErrors({})
    setShowResetDialog(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return

    const validationErrors = validateEmployee(values, existingEmails)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    try {
      const employee = await dispatch(createEmployee(toPayload(values))).unwrap()
      setNotification({
        type: 'success',
        message: `${employee.firstName} ${employee.lastName} was added successfully.`,
      })
      resetForm()
    } catch (error) {
      setNotification({
        type: 'error',
        message: typeof error === 'string' ? error : 'Failed to add employee. Please try again.',
      })
    }
  }

  return (
    <section>
      {notification && (
        <Notification type={notification.type} message={notification.message} onClose={closeNotification} />
      )}

      <div className="page-header">
        <div>
          <h1>Add Employee</h1>
          <p className="subtitle">Fill in the details below to add a new employee.</p>
        </div>
        <Link to="/employees" className="btn btn-secondary">
          Back to list
        </Link>
      </div>

      <form className="card employee-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <FormField
            label="First Name"
            name="firstName"
            value={values.firstName}
            onChange={handleChange}
            error={errors.firstName}
          />
          <FormField
            label="Last Name"
            name="lastName"
            value={values.lastName}
            onChange={handleChange}
            error={errors.lastName}
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
          />
          <FormField
            label="Age"
            name="age"
            type="number"
            value={values.age}
            onChange={handleChange}
            error={errors.age}
          />
          <FormField
            label="Gender"
            name="gender"
            value={values.gender}
            onChange={handleChange}
            error={errors.gender}
            options={GENDERS}
          />
          <FormField
            label="Phone"
            name="phone"
            type="tel"
            value={values.phone}
            onChange={handleChange}
            error={errors.phone}
          />
          <FormField
            label="Department"
            name="department"
            value={values.department}
            onChange={handleChange}
            error={errors.department}
            options={DEPARTMENTS}
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setShowResetDialog(true)}
            disabled={!isDirty || isSubmitting}
          >
            Reset
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Add Employee'}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={showResetDialog}
        title="Reset form?"
        message="All the details you have entered will be cleared."
        confirmLabel="Reset"
        onConfirm={resetForm}
        onCancel={() => setShowResetDialog(false)}
      />
    </section>
  )
}
