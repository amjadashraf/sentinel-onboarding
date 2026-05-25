import type { OnboardingRecord, RiskClassification } from '../types'

const HIGH_RISK_COUNTRIES = new Set(['Russia', 'Belarus', 'Venezuela'])
const MEDIUM_RISK_COUNTRIES = new Set([
  'Brazil',
  'Turkey',
  'South Africa',
  'Mexico',
  'UAE',
  'China',
])
const ELEVATED_SOURCE_OF_FUNDS = new Set(['Inheritance', 'Gift', 'Other'])

const TIER_RANK: Record<RiskClassification, number> = {
  LOW: 0,
  MEDIUM: 1,
  HIGH: 2,
}

export function computeRiskClassification(
  record: Pick<
    OnboardingRecord,
    | 'pep_status'
    | 'sanctions_screening_match'
    | 'adverse_media_flag'
    | 'country_of_tax_residence'
    | 'client_type'
    | 'annual_income'
    | 'source_of_funds'
  >,
): RiskClassification {
  if (
    record.pep_status ||
    record.sanctions_screening_match ||
    record.adverse_media_flag ||
    HIGH_RISK_COUNTRIES.has(record.country_of_tax_residence)
  ) {
    return 'HIGH'
  }

  if (
    record.client_type === 'ENTITY' ||
    MEDIUM_RISK_COUNTRIES.has(record.country_of_tax_residence) ||
    (record.annual_income > 500_000 &&
      ELEVATED_SOURCE_OF_FUNDS.has(record.source_of_funds))
  ) {
    return 'MEDIUM'
  }

  return 'LOW'
}

export function riskMismatch(
  stored: RiskClassification,
  computed: RiskClassification,
): boolean {
  return TIER_RANK[computed] !== TIER_RANK[stored]
}

export function riskLabel(tier: RiskClassification): string {
  return tier
}
