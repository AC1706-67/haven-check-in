import RadioGroup from './RadioGroup'

type YNPProps = {
  name: string
  value: string
  onChange: (v: string) => void
}

export default function YNP({ name, value, onChange }: YNPProps) {
  return (
    <RadioGroup name={name} options={['Yes', 'No', 'Prefer not to say']} value={value} onChange={onChange} />
  )
}
