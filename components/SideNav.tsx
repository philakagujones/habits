'use client'

type View = 'home' | 'stats' | 'manage'

interface Props {
  active: View
  onNavigate: (view: View) => void
  onAdd: () => void
}

export default function SideNav({ active, onNavigate, onAdd }: Props) {
  return (
    <aside className="hidden lg:flex flex-col w-64 h-full shrink-0 glass-nav border-r border-border overflow-y-auto">
      {/* App name */}
      <div className="px-5 pt-8 pb-5">
        <p className="font-serif text-xl text-app-text tracking-tight">Habits</p>
      </div>

      {/* Nav items — each item has its own px-3 wrapper for inset from sidebar edges */}
      <nav className="flex-1 flex flex-col gap-1 py-1">
        <SideNavItem
          label="Today"
          active={active === 'home'}
          onClick={() => onNavigate('home')}
          icon={<HomeIcon />}
        />
        <SideNavItem
          label="Stats"
          active={active === 'stats'}
          onClick={() => onNavigate('stats')}
          icon={<StatsIcon />}
        />
        <SideNavItem
          label="Manage"
          active={active === 'manage'}
          onClick={() => onNavigate('manage')}
          icon={<ManageIcon />}
        />
      </nav>

      {/* New Habit button with separator */}
      <div className="px-3 pt-3 pb-6 border-t border-border/30">
        <button
          onClick={onAdd}
          className="w-full py-2.5 rounded-xl bg-accent text-white text-sm font-medium font-sans flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-white stroke-2 [stroke-linecap:round] [stroke-linejoin:round] shrink-0">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Habit
        </button>
      </div>
    </aside>
  )
}

function SideNavItem({
  label,
  active,
  onClick,
  icon,
}: {
  label: string
  active: boolean
  onClick: () => void
  icon: React.ReactNode
}) {
  return (
    <div className="px-3">
      <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-sans transition-colors cursor-pointer ${
          active
            ? 'bg-accent/15 text-accent font-medium'
            : 'text-muted hover:text-app-text dark:hover:bg-white/5 hover:bg-black/5'
        }`}
      >
        {icon}
        {label}
      </button>
    </div>
  )
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 shrink-0 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  )
}

function StatsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 shrink-0 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  )
}

function ManageIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 shrink-0 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
      <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
    </svg>
  )
}
