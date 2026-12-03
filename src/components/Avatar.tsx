import { initials } from '../utils/format'

export function Avatar({ name, id = 0, size = 'md' }: { name: string; id?: number; size?: 'sm' | 'md' }) {
  return (
    <span className={`avatar avatar--${id % 5} avatar--${size}`} aria-hidden="true">
      {initials(name)}
    </span>
  )
}
