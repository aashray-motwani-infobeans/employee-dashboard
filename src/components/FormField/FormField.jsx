import './FormField.css'

export default function FormField({ label, name, type = 'text', value, onChange, error, options, placeholder }) {
  const fieldProps = { id: name, name, value, onChange }

  return (
    <div className={error ? 'form-field has-error' : 'form-field'}>
      <label htmlFor={name}>{label}</label>
      {options ? (
        <select {...fieldProps}>
          <option value="">{placeholder ?? `Select ${label.toLowerCase()}`}</option>
          {options.map((option) => (
            <option key={option.value ?? option} value={option.value ?? option}>
              {option.label ?? option}
            </option>
          ))}
        </select>
      ) : (
        <input type={type} placeholder={placeholder} {...fieldProps} />
      )}
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}
