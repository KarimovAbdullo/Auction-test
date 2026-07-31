import type { InputHTMLAttributes, Ref } from 'react'
import styles from './FormControls.module.css'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>
}

export function Input({ className, ref, ...props }: InputProps) {
  const classes = [styles.control, className].filter(Boolean).join(' ')
  return <input ref={ref} className={classes} {...props} />
}
