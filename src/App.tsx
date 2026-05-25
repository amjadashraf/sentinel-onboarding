import { useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { Dashboard, countAuditStats } from './components/Dashboard'
import { RecordList } from './components/RecordList'
import { RecordDetail } from './components/RecordDetail'
import { NewAssessmentForm } from './components/NewAssessmentForm'
import { loadOnboardingCsv } from './lib/csv'
import { auditRecord } from './lib/validation'
import type { OnboardingRecord } from './types'
import './index.css'

type View = 'records' | 'new'

function App() {
  const [records, setRecords] = useState<OnboardingRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [view, setView] = useState<View>('records')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [listFilter, setListFilter] = useState<'all' | 'findings'>('all')
  const [branchFilter, setBranchFilter] = useState('')

  useEffect(() => {
    loadOnboardingCsv()
      .then((data) => {
        setRecords(data)
        if (data.length) setSelectedId(data[0].client_id)
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Load failed'))
      .finally(() => setLoading(false))
  }, [])

  const audits = useMemo(() => {
    const map = new Map(
      records.map((r) => [r.client_id, auditRecord(r)] as const),
    )
    return map
  }, [records])

  const branches = useMemo(
    () => [...new Set(records.map((r) => r.branch))].sort(),
    [records],
  )

  const { findings, mismatches } = countAuditStats([...audits.values()])
  const highRisk = records.filter((r) => r.risk_classification === 'HIGH').length

  const selected = records.find((r) => r.client_id === selectedId)
  const selectedAudit = selectedId ? audits.get(selectedId) : undefined

  function handleNewRecord(record: OnboardingRecord) {
    setRecords((prev) => [record, ...prev])
    setSelectedId(record.client_id)
    setView('records')
  }

  if (loading) {
    return (
      <div className="app-shell">
        <p className="loading">Loading onboarding records…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="app-shell">
        <p className="alert alert-error">{error}</p>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Header view={view} onViewChange={setView} />

      {view === 'records' ? (
        <>
          <Dashboard
            total={records.length}
            findings={findings}
            highRisk={highRisk}
            mismatches={mismatches}
          />

          <div className="toolbar card">
            <label className="toolbar-field">
              <span>Branch</span>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
              >
                <option value="">All branches</option>
                {branches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
            <div className="toolbar-segment" role="group" aria-label="Filter">
              <button
                type="button"
                className={`seg-btn ${listFilter === 'all' ? 'active' : ''}`}
                onClick={() => setListFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                className={`seg-btn ${listFilter === 'findings' ? 'active' : ''}`}
                onClick={() => setListFilter('findings')}
              >
                Findings only
              </button>
            </div>
          </div>

          <div className="records-layout">
            <section className="card records-panel" aria-label="Client list">
              <h2 className="panel-title">Onboarding records</h2>
              <RecordList
                records={records}
                audits={audits}
                filter={listFilter}
                branchFilter={branchFilter}
                onSelect={setSelectedId}
                selectedId={selectedId}
              />
            </section>

            <section className="detail-panel" aria-label="Record detail">
              {selected && selectedAudit ? (
                <RecordDetail record={selected} audit={selectedAudit} />
              ) : (
                <p className="empty-state card">Select a record to view details.</p>
              )}
            </section>
          </div>
        </>
      ) : (
        <NewAssessmentForm
          existingIds={records.map((r) => r.client_id)}
          onSubmit={handleNewRecord}
          onCancel={() => setView('records')}
        />
      )}
    </div>
  )
}

export default App
