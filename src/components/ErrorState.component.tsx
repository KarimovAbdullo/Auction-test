import { ErrorIcon } from './ui/icons'
import styles from './ErrorState.module.css'

export interface ErrorStateProps {
  message: string
}

export function ErrorState({ message }: ErrorStateProps) {
  return (
    <div className={styles.errorState} role="alert">
      <ErrorIcon className={styles.icon} />
      <p className={styles.message}>{message}</p>
    </div>
  )
}
