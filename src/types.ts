export type RiskClassification = 'LOW' | 'MEDIUM' | 'HIGH'
export type KycStatus =
  | 'APPROVED'
  | 'PENDING'
  | 'REJECTED'
  | 'ENHANCED_DUE_DILIGENCE'
export type ClientType = 'INDIVIDUAL' | 'ENTITY'

export type SourceOfFunds =
  | 'Employment'
  | 'Business Income'
  | 'Investment Returns'
  | 'Inheritance'
  | 'Property Sale'
  | 'Pension'
  | 'Gift'
  | 'Other'

export interface OnboardingRecord {
  client_id: string
  branch: string
  onboarding_date: string
  client_name: string
  client_type: ClientType
  country_of_tax_residence: string
  annual_income: number
  source_of_funds: SourceOfFunds
  pep_status: boolean
  sanctions_screening_match: boolean
  adverse_media_flag: boolean
  risk_classification: RiskClassification
  kyc_status: KycStatus
  id_verification_date: string
  relationship_manager: string
  documentation_complete: boolean
  /** Set when created in-app (not from CSV) */
  assessed_at?: string
}

export interface RecordAudit {
  client_id: string
  computed_risk: RiskClassification
  stored_risk: RiskClassification
  risk_mismatch: boolean
  missing_fields: string[]
  has_findings: boolean
}
