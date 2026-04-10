type Priority = 'LOW' | 'MEDIUM' | 'HIGH'

const priorityClasses: Record<Priority, string> = {
  LOW: 'bg-green-100 text-green-800',
  MEDIUM: 'bg-amber-100 text-amber-800',
  HIGH: 'bg-red-100 text-red-800',
}

interface BadgeProps {
  priority: Priority
}

export function Badge({ priority }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${priorityClasses[priority]}`}
    >
      {priority}
    </span>
  )
}
