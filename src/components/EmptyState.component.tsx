import { InboxIcon } from './ui/icons'
import styles from './EmptyState.module.css'

export interface EmptyStateProps {
  message: string
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className={styles.emptyState} role="status">
      <InboxIcon className={styles.icon} />
      <p className={styles.message}>{message}</p>
    </div>
  )
}
