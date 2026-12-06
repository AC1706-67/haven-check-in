type RadioGroupProps = {
  name: string
  options: string[]
  value: string
  onChange: (v: string) => void
}

export default function RadioGroup({ name, options, value, onChange }: RadioGroupProps) {
  return (
    <div className="radio-row">
      {options.map(o => (
        <label key={o} className={`radio-item ${value === o ? 'selected' : ''}`}>
          <input type="radio" name={name} checked={value === o} onChange={() => onChange(o)} />
          {o}
        </label>
      ))}
    </div>
  )
}
