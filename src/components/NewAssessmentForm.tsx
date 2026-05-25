import { useMemo, useState } from 'react'
import type {
  ClientType,
  KycStatus,
  OnboardingRecord,
  SourceOfFunds,
} from '../types'
import { computeRiskClassification } from '../lib/riskEngine'

const BRANCHES = ['Mayfair', 'Edinburgh', 'Manchester', 'Canary Wharf']
const SOURCES: SourceOfFunds[] = [
  'Employment',
  'Business Income',
  'Investment Returns',
  'Inheritance',
  'Property Sale',
  'Pension',
  'Gift',
  'Other',
]

interface NewAssessmentFormProps {
  existingIds: string[]
  onSubmit: (record: OnboardingRecord) => void
  onCancel: () => void
}

const emptyForm = {
  branch: 'Canary Wharf',
  client_name: '',
  client_type: 'INDIVIDUAL' as ClientType,
  country_of_tax_residence: 'United Kingdom',
  annual_income: '',
  source_of_funds: 'Employment' as SourceOfFunds,
  pep_status: false,
  sanctions_screening_match: false,
  adverse_media_flag: false,
  relationship_manager: '',
  documentation_complete: true,
  id_verification_date: '',
}

export function NewAssessmentForm({
  existingIds,
  onSubmit,
  onCancel,
}: NewAssessmentFormProps) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<string[]>([])

  const previewRisk = useMemo(() => {
    const income = Number(form.annual_income)
    if (!form.client_name || Number.isNaN(income)) return null
    return computeRiskClassification({
      pep_status: form.pep_status,
      sanctions_screening_match: form.sanctions_screening_match,
      adverse_media_flag: form.adverse_media_flag,
      country_of_tax_residence: form.country_of_tax_residence,
      client_type: form.client_type,
      annual_income: income,
      source_of_funds: form.source_of_funds,
    })
  }, [form])

  const suggestedKyc = useMemo((): KycStatus => {
    if (!previewRisk) return 'PENDING'
    if (previewRisk === 'HIGH') return 'ENHANCED_DUE_DILIGENCE'
    return 'PENDING'
  }, [previewRisk])

  function validate(): string[] {
    const errs: string[] = []
    if (!form.client_name.trim()) errs.push('Client name is required')
    if (!form.relationship_manager.trim())
      errs.push('Relationship manager is required')
    const income = Number(form.annual_income)
    if (form.annual_income === '' || Number.isNaN(income) || income < 0)
      errs.push('Valid annual income is required')
    if (!form.country_of_tax_residence.trim())
      errs.push('Country of tax residence is required')
    if (!form.documentation_complete)
      errs.push('Documentation must be complete before submission')
    return errs
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (errs.length) {
      setErrors(errs)
      return
    }

    const income = Number(form.annual_income)
    const risk = computeRiskClassification({
      ...form,
      annual_income: income,
    })

    const nextNum =
      Math.max(
        0,
        ...existingIds.map((id) => {
          const m = id.match(/CLT-(\d+)/)
          return m ? parseInt(m[1], 10) : 0
        }),
      ) + 1
    const client_id = `CLT-${String(nextNum).padStart(3, '0')}`
    const today = new Date().toISOString().slice(0, 10)

    const record: OnboardingRecord = {
      client_id,
      branch: form.branch,
      onboarding_date: today,
      client_name: form.client_name.trim(),
      client_type: form.client_type,
      country_of_tax_residence: form.country_of_tax_residence.trim(),
      annual_income: income,
      source_of_funds: form.source_of_funds,
      pep_status: form.pep_status,
      sanctions_screening_match: form.sanctions_screening_match,
      adverse_media_flag: form.adverse_media_flag,
      risk_classification: risk,
      kyc_status: suggestedKyc,
      id_verification_date: form.id_verification_date,
      relationship_manager: form.relationship_manager.trim(),
      documentation_complete: form.documentation_complete,
      assessed_at: new Date().toISOString(),
    }

    onSubmit(record)
    setForm(emptyForm)
    setErrors([])
  }

  return (
    <form className="assessment-form card" onSubmit={handleSubmit}>
      <h2>New client assessment</h2>
      <p className="form-hint">
        Complete at point of intake. Risk tier is computed from regulatory rules.
      </p>

      {errors.length > 0 && (
        <div className="alert alert-error" role="alert">
          <ul>
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="form-grid">
        <label className="field">
          <span>Branch</span>
          <select
            value={form.branch}
            onChange={(e) => setForm({ ...form, branch: e.target.value })}
          >
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>

        <label className="field field-wide">
          <span>Client name</span>
          <input
            type="text"
            value={form.client_name}
            onChange={(e) => setForm({ ...form, client_name: e.target.value })}
            autoComplete="name"
          />
        </label>

        <label className="field">
          <span>Client type</span>
          <select
            value={form.client_type}
            onChange={(e) =>
              setForm({ ...form, client_type: e.target.value as ClientType })
            }
          >
            <option value="INDIVIDUAL">Individual</option>
            <option value="ENTITY">Entity</option>
          </select>
        </label>

        <label className="field">
          <span>Country of tax residence</span>
          <input
            type="text"
            value={form.country_of_tax_residence}
            onChange={(e) =>
              setForm({ ...form, country_of_tax_residence: e.target.value })
            }
          />
        </label>

        <label className="field">
          <span>Annual income (GBP)</span>
          <input
            type="number"
            min={0}
            value={form.annual_income}
            onChange={(e) => setForm({ ...form, annual_income: e.target.value })}
          />
        </label>

        <label className="field">
          <span>Source of funds</span>
          <select
            value={form.source_of_funds}
            onChange={(e) =>
              setForm({
                ...form,
                source_of_funds: e.target.value as SourceOfFunds,
              })
            }
          >
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Relationship manager</span>
          <input
            type="text"
            value={form.relationship_manager}
            onChange={(e) =>
              setForm({ ...form, relationship_manager: e.target.value })
            }
          />
        </label>

        <label className="field">
          <span>ID verification date</span>
          <input
            type="date"
            value={form.id_verification_date}
            onChange={(e) =>
              setForm({ ...form, id_verification_date: e.target.value })
            }
          />
        </label>

        <fieldset className="field field-wide flags-fieldset">
          <legend>Screening flags</legend>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.pep_status}
              onChange={(e) =>
                setForm({ ...form, pep_status: e.target.checked })
              }
            />
            Politically Exposed Person (PEP)
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.sanctions_screening_match}
              onChange={(e) =>
                setForm({
                  ...form,
                  sanctions_screening_match: e.target.checked,
                })
              }
            />
            Sanctions list match
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.adverse_media_flag}
              onChange={(e) =>
                setForm({ ...form, adverse_media_flag: e.target.checked })
              }
            />
            Adverse media
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.documentation_complete}
              onChange={(e) =>
                setForm({
                  ...form,
                  documentation_complete: e.target.checked,
                })
              }
            />
            Documentation complete
          </label>
        </fieldset>
      </div>

      {previewRisk && (
        <div className="risk-preview">
          <span>Computed risk tier:</span>
          <span className={`risk-badge risk-${previewRisk.toLowerCase()}`}>
            {previewRisk}
          </span>
          {previewRisk === 'HIGH' && (
            <p className="risk-note">
              HIGH risk requires Enhanced Due Diligence and senior compliance
              sign-off.
            </p>
          )}
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          Save assessment
        </button>
      </div>
    </form>
  )
}
