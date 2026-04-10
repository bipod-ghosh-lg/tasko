'use client'

type FilterValue = 'ALL' | 'TODO' | 'IN_PROGRESS' | 'DONE'

const filters: { label: string; value: FilterValue }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'To Do', value: 'TODO' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Done', value: 'DONE' },
]

interface TaskFiltersProps {
  active: FilterValue
  onChange: (value: FilterValue) => void
}

export function TaskFilters({ active, onChange }: TaskFiltersProps) {
  return (
    <div className="flex gap-1">
      {filters.map(f => (
        <button
          key={f.value}
          onClick={() => onChange(f.value)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            active === f.value
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}
