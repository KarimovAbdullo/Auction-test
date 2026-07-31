import styles from './Skeleton.module.css'

export interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  const classes = className ? `${styles.skeleton} ${className}` : styles.skeleton
  return <div className={classes} aria-hidden="true" />
}
