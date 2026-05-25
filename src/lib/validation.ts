import type { OnboardingRecord, RecordAudit } from '../types'
import { computeRiskClassification, riskMismatch } from './riskEngine'

const REQUIRED_FIELDS: (keyof OnboardingRecord)[] = [
  'client_id',
  'branch',
  'onboarding_date',
  'client_name',
  'client_type',
  'country_of_tax_residence',
  'annual_income',
  'source_of_funds',
  'relationship_manager',
]

export function getMissingFields(record: OnboardingRecord): string[] {
  const missing: string[] = []

  for (const field of REQUIRED_FIELDS) {
    const value = record[field]
    if (value === '' || value === undefined || value === null) {
      missing.push(field)
    }
  }

  if (Number.isNaN(record.annual_income)) {
    missing.push('annual_income')
  }

  if (!record.documentation_complete) {
    missing.push('documentation_complete')
  }

  if (record.kyc_status === 'APPROVED' && !record.id_verification_date) {
    missing.push('id_verification_date')
  }

  return [...new Set(missing)]
}

export function auditRecord(record: OnboardingRecord): RecordAudit {
  const computed_risk = computeRiskClassification(record)
  const missing_fields = getMissingFields(record)
  const risk_mismatch_flag = riskMismatch(
    record.risk_classification,
    computed_risk,
  )

  return {
    client_id: record.client_id,
    computed_risk,
    stored_risk: record.risk_classification,
    risk_mismatch: risk_mismatch_flag,
    missing_fields,
    has_findings: risk_mismatch_flag || missing_fields.length > 0,
  }
}
