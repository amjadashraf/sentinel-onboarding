import type { OnboardingRecord, RecordAudit } from '../types'

interface RecordDetailProps {
  record: OnboardingRecord
  audit: RecordAudit
}

export function RecordDetail({ record, audit }: RecordDetailProps) {
  return (
    <article className="record-detail card">
      <header className="detail-header">
        <h2>{record.client_name}</h2>
        <span className={`risk-badge risk-${record.risk_classification.toLowerCase()}`}>
          Stored: {record.risk_classification}
        </span>
      </header>

      {audit.has_findings && (
        <div className="alert alert-warning" role="alert">
          <strong>Audit finding</strong>
          <ul>
            {audit.risk_mismatch && (
              <li>
                Risk mismatch: stored {audit.stored_risk}, rules compute{' '}
                <strong>{audit.computed_risk}</strong>
              </li>
            )}
            {audit.missing_fields.length > 0 && (
              <li>Missing or incomplete: {audit.missing_fields.join(', ')}</li>
            )}
          </ul>
        </div>
      )}

      <dl className="detail-grid">
        <div>
          <dt>Client ID</dt>
          <dd>{record.client_id}</dd>
        </div>
        <div>
          <dt>Branch</dt>
          <dd>{record.branch}</dd>
        </div>
        <div>
          <dt>Onboarding date</dt>
          <dd>{record.onboarding_date}</dd>
        </div>
        <div>
          <dt>Client type</dt>
          <dd>{record.client_type}</dd>
        </div>
        <div>
          <dt>Tax residence</dt>
          <dd>{record.country_of_tax_residence}</dd>
        </div>
        <div>
          <dt>Annual income (GBP)</dt>
          <dd>{record.annual_income.toLocaleString('en-GB')}</dd>
        </div>
        <div>
          <dt>Source of funds</dt>
          <dd>{record.source_of_funds}</dd>
        </div>
        <div>
          <dt>PEP</dt>
          <dd>{record.pep_status ? 'Yes' : 'No'}</dd>
        </div>
        <div>
          <dt>Sanctions match</dt>
          <dd>{record.sanctions_screening_match ? 'Yes' : 'No'}</dd>
        </div>
        <div>
          <dt>Adverse media</dt>
          <dd>{record.adverse_media_flag ? 'Yes' : 'No'}</dd>
        </div>
        <div>
          <dt>Computed risk</dt>
          <dd>
            <span className={`risk-badge risk-${audit.computed_risk.toLowerCase()}`}>
              {audit.computed_risk}
            </span>
          </dd>
        </div>
        <div>
          <dt>KYC status</dt>
          <dd>{record.kyc_status}</dd>
        </div>
        <div>
          <dt>ID verification</dt>
          <dd>{record.id_verification_date || '—'}</dd>
        </div>
        <div>
          <dt>Relationship manager</dt>
          <dd>{record.relationship_manager || '—'}</dd>
        </div>
        <div>
          <dt>Documentation complete</dt>
          <dd>{record.documentation_complete ? 'Yes' : 'No'}</dd>
        </div>
        {record.assessed_at && (
          <div>
            <dt>Assessed at</dt>
            <dd>{new Date(record.assessed_at).toLocaleString('en-GB')}</dd>
          </div>
        )}
      </dl>
    </article>
  )
}
