type View = 'records' | 'new'

interface HeaderProps {
  view: View
  onViewChange: (view: View) => void
}

export function Header({ view, onViewChange }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand">
        <h1 className="wordmark">
          <span className="wordmark-halcyon">Halcyon</span> Capital Partners
        </h1>
        <p className="subtitle">SENTINEL Onboarding</p>
      </div>
      <nav className="header-nav" aria-label="Main navigation">
        <button
          type="button"
          className={`nav-btn ${view === 'records' ? 'active' : ''}`}
          onClick={() => onViewChange('records')}
        >
          Records
        </button>
        <button
          type="button"
          className={`nav-btn nav-btn-primary ${view === 'new' ? 'active' : ''}`}
          onClick={() => onViewChange('new')}
        >
          New assessment
        </button>
      </nav>
    </header>
  )
}
