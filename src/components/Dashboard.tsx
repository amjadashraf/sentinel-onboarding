import type { RecordAudit } from '../types'

interface DashboardProps {
  total: number
  findings: number
  highRisk: number
  mismatches: number
}

export function Dashboard({
  total,
  findings,
  highRisk,
  mismatches,
}: DashboardProps) {
  return (
    <section className="dashboard" aria-label="Summary metrics">
      <div className="kpi-card">
        <span className="kpi-label">Total records</span>
        <span className="kpi-value">{total}</span>
      </div>
      <div className="kpi-card">
        <span className="kpi-label">Audit findings</span>
        <span className="kpi-value kpi-warning">{findings}</span>
      </div>
      <div className="kpi-card">
        <span className="kpi-label">High risk</span>
        <span className="kpi-value kpi-error">{highRisk}</span>
      </div>
      <div className="kpi-card">
        <span className="kpi-label">Risk mismatches</span>
        <span className="kpi-value kpi-warning">{mismatches}</span>
      </div>
    </section>
  )
}

export function countAuditStats(audits: RecordAudit[]) {
  return {
    findings: audits.filter((a) => a.has_findings).length,
    mismatches: audits.filter((a) => a.risk_mismatch).length,
  }
}
