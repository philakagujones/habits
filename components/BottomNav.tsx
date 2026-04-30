'use client'

type View = 'home' | 'stats' | 'manage'

interface Props {
  active: View
  onNavigate: (view: View) => void
  onAdd: () => void
}

export default function BottomNav({ active, onNavigate, onAdd }: Props) {
  return (
    <nav
      className="fixed left-1/2 -translate-x-1/2 z-50
                 w-[min(92vw,420px)] md:w-[460px]
                 glass-nav border border-(--glass-border)
                 rounded-full shadow-[var(--glass-shadow)]
                 flex items-center
                 px-2 py-2"
      style={{ bottom: 'max(env(safe-area-inset-bottom), 12px)' }}
    >
      <NavBtn
        label="Today"
        active={active === 'home'}
        onClick={() => onNavigate('home')}
        icon={
          <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        }
      />
      <NavBtn
        label="Add"
        active={false}
        onClick={onAdd}
        icon={
          <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="16"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
        }
      />
      <NavBtn
        label="Stats"
        active={active === 'stats'}
        onClick={() => onNavigate('stats')}
        icon={
          <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        }
      />
      <NavBtn
        label="Manage"
        active={active === 'manage'}
        onClick={() => onNavigate('manage')}
        icon={
          <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
            <path d="M12 15.5A3.5 3.5 0 1 0 12 8a3.5 3.5 0 0 0 0 7.5z" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.18.38.45.72.8 1 .34.27.75.4 1.19.4H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15z" />
          </svg>
        }
      />
    </nav>
  )
}

function NavBtn({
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
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center justify-center gap-1 !py-2 rounded-full text-[10px] font-sans cursor-pointer transition-all active:scale-95 ${
        active
          ? 'bg-app-text/[0.08] text-app-text font-medium'
          : 'text-muted hover:text-app-text'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}
