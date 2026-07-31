import type { InputHTMLAttributes, ReactNode, Ref } from 'react'
import styles from './FormControls.module.css'

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode
  ref?: Ref<HTMLInputElement>
}

export function Checkbox({ label, className, ref, ...props }: CheckboxProps) {
  const classes = [styles.checkbox, className].filter(Boolean).join(' ')
  return (
    <label className={styles.checkboxLabel}>
      <input ref={ref} type="checkbox" className={classes} {...props} />
      <span>{label}</span>
    </label>
  )
}
