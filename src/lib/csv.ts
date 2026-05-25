import type {
  ClientType,
  KycStatus,
  OnboardingRecord,
  RiskClassification,
  SourceOfFunds,
} from '../types'

function parseBool(value: string): boolean {
  return value.trim().toUpperCase() === 'TRUE'
}

function parseRow(line: string, headers: string[]): OnboardingRecord | null {
  const values: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
      continue
    }
    if (ch === ',' && !inQuotes) {
      values.push(current.trim())
      current = ''
      continue
    }
    current += ch
  }
  values.push(current.trim())

  if (values.length < headers.length) return null

  const row: Record<string, string> = {}
  headers.forEach((h, i) => {
    row[h] = values[i] ?? ''
  })

  return {
    client_id: row.client_id,
    branch: row.branch,
    onboarding_date: row.onboarding_date,
    client_name: row.client_name,
    client_type: row.client_type as ClientType,
    country_of_tax_residence: row.country_of_tax_residence,
    annual_income: Number(row.annual_income) || 0,
    source_of_funds: row.source_of_funds as SourceOfFunds,
    pep_status: parseBool(row.pep_status),
    sanctions_screening_match: parseBool(row.sanctions_screening_match),
    adverse_media_flag: parseBool(row.adverse_media_flag),
    risk_classification: row.risk_classification as RiskClassification,
    kyc_status: row.kyc_status as KycStatus,
    id_verification_date: row.id_verification_date,
    relationship_manager: row.relationship_manager,
    documentation_complete: parseBool(row.documentation_complete),
  }
}

export function parseCsv(text: string): OnboardingRecord[] {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map((h) => h.trim())
  const records: OnboardingRecord[] = []

  for (let i = 1; i < lines.length; i++) {
    const record = parseRow(lines[i], headers)
    if (record) records.push(record)
  }

  return records
}

export async function loadOnboardingCsv(): Promise<OnboardingRecord[]> {
  const res = await fetch('/client_onboarding.csv')
  if (!res.ok) throw new Error('Failed to load client_onboarding.csv')
  const text = await res.text()
  return parseCsv(text)
}
