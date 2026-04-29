'use client'

type View = 'home' | 'stats' | 'manage'

interface Props {
  active: View
  onNavigate: (view: View) => void
  onAdd: () => void
}

export default function BottomNav({ active, onNavigate, onAdd }: Props) {
  return (
    <nav className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-107.5 glass-nav border-t border-(--glass-border) flex justify-around pt-2 pb-7 z-50">
      <NavBtn
        label="Today"
        active={active === 'home'}
        onClick={() => onNavigate('home')}
        icon={
          <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-current fill-none stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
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
          <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-current fill-none stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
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
          <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-current fill-none stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        }
      />
      <NavBtn
        label="Manage"
        active={active === 'manage'}
        onClick={() => onNavigate('manage')}
        icon={
          <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-current fill-none stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
            <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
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
      className={`flex flex-col items-center gap-1 px-5 py-2 rounded-xl text-[10px] font-sans transition-colors cursor-pointer ${
        active ? 'text-app-text' : 'text-muted'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}
