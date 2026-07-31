import type { Ref, SelectHTMLAttributes } from 'react'
import styles from './FormControls.module.css'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  ref?: Ref<HTMLSelectElement>
}

export function Select({ className, ref, ...props }: SelectProps) {
  const classes = [styles.control, className].filter(Boolean).join(' ')
  return <select ref={ref} className={classes} {...props} />
}
