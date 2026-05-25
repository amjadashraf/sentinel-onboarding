import type { OnboardingRecord, RecordAudit } from '../types'

interface RecordListProps {
  records: OnboardingRecord[]
  audits: Map<string, RecordAudit>
  filter: 'all' | 'findings'
  branchFilter: string
  onSelect: (id: string) => void
  selectedId: string | null
}

export function RecordList({
  records,
  audits,
  filter,
  branchFilter,
  onSelect,
  selectedId,
}: RecordListProps) {
  const filtered = records.filter((r) => {
    if (branchFilter && r.branch !== branchFilter) return false
    if (filter === 'findings') {
      const audit = audits.get(r.client_id)
      return audit?.has_findings
    }
    return true
  })

  return (
    <div className="record-list">
      {filtered.length === 0 ? (
        <p className="empty-state">No records match this filter.</p>
      ) : (
        <ul className="record-list-ul">
          {filtered.map((r) => {
            const audit = audits.get(r.client_id)
            const hasFindings = audit?.has_findings
            return (
              <li key={r.client_id}>
                <button
                  type="button"
                  className={`record-row ${selectedId === r.client_id ? 'selected' : ''}`}
                  onClick={() => onSelect(r.client_id)}
                >
                  <div className="record-row-main">
                    <span className="record-name">{r.client_name}</span>
                    <span className="record-id">{r.client_id}</span>
                  </div>
                  <div className="record-row-meta">
                    <span className="record-branch">{r.branch}</span>
                    <span
                      className={`risk-badge risk-${r.risk_classification.toLowerCase()}`}
                    >
                      {r.risk_classification}
                    </span>
                    {hasFindings && (
                      <span className="finding-badge" title="Audit finding">
                        !
                      </span>
                    )}
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
