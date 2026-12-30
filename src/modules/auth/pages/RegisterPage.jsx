import { ArrowRight, BookOpen, Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../../services/api'
import { endpoints } from '../../../services/endpoints'
import { Button } from '../../../components/ui/Button'
import { InputField } from '../../../components/ui/InputField'
import { PasswordField } from '../../../components/ui/PasswordField'
import { useAuth } from '../../../hooks/useAuth'
import { AuthFrame } from '../components/AuthFrame'

const initialValues = {
  name: '',
  email: '',
  phone: '',
  university_id: '',
  programme_id: '',
  year_of_study: '1',
  business_name: '',
  location_on_campus: '',
  password: '',
  password_confirmation: '',
}

function fieldErrors(error) {
  return Object.fromEntries(
    Object.entries(error.response?.data?.errors ?? {}).map(([key, messages]) => [key, messages[0]]),
  )
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [accountType, setAccountType] = useState('student')
  const [values, setValues] = useState(initialValues)
  const [universities, setUniversities] = useState([])
  const [programmes, setProgrammes] = useState([])
  const [universitiesLoading, setUniversitiesLoading] = useState(true)
  const [programmesLoading, setProgrammesLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [catalogueError, setCatalogueError] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [termsError, setTermsError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    api.get(endpoints.universities)
      .then(({ data }) => {
        if (active) setUniversities(data.data ?? [])
      })
      .catch(() => {
        if (active) setCatalogueError('Universities could not be loaded. Refresh the page to try again.')
      })
      .finally(() => {
        if (active) setUniversitiesLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (accountType !== 'student' || !values.university_id) return undefined

    let active = true
    api.get(`${endpoints.universities}/${values.university_id}/programmes`)
      .then(({ data }) => {
        if (active) setProgrammes(data.data ?? [])
      })
      .catch(() => {
        if (active) setCatalogueError('Programmes could not be loaded. Please try selecting your university again.')
      })
      .finally(() => {
        if (active) setProgrammesLoading(false)
      })
    return () => { active = false }
  }, [accountType, values.university_id])

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === 'university_id' ? { programme_id: '' } : {}),
    }))
    if (name === 'university_id') {
      setProgrammes([])
      setProgrammesLoading(accountType === 'student' && Boolean(value))
      setCatalogueError('')
      setErrors((current) => ({ ...current, programme_id: undefined }))
    }
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFormError('')
  }

  function chooseAccountType(type) {
    setAccountType(type)
    setErrors({})
    setFormError('')
    setCatalogueError('')
    setProgrammes([])
    setProgrammesLoading(type === 'student' && Boolean(values.university_id))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrors({})
    setFormError('')
    if (!acceptedTerms) {
      setTermsError('Please agree to the Terms of Service and Privacy Policy to continue.')
      return
    }
    setTermsError('')
    setSubmitting(true)

    const payload = {
      account_type: accountType,
      name: values.name,
      email: values.email,
      phone: values.phone,
      university_id: values.university_id,
      password: values.password,
      password_confirmation: values.password_confirmation,
      ...(accountType === 'student'
        ? {
            programme_id: values.programme_id || null,
            year_of_study: Number(values.year_of_study),
          }
        : {
            business_name: values.business_name,
            location_on_campus: values.location_on_campus,
          }),
    }

    try {
      await register(payload)
      navigate(accountType === 'vendor' ? '/workspace/vendor' : '/dashboard', { replace: true })
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(fieldErrors(error))
      } else {
        setFormError(error.response?.data?.message ?? 'We couldn’t create your account. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const selectClass = (hasError) => `min-h-12 w-full rounded-xl border bg-white px-3.5 text-sm text-navy outline-none transition focus:border-emerald focus:ring-4 focus:ring-emerald/10 ${hasError ? 'border-rose-300' : 'border-slate-200'}`
  const vendorAccount = accountType === 'vendor'

  return (
    <AuthFrame
      accountType={accountType}
      showLegalNotice={false}
      eyebrow={vendorAccount ? 'Join Kampasi as a campus vendor' : 'Join the campus community'}
      title={vendorAccount ? 'Grow your campus business' : 'Create your student account'}
      description={vendorAccount
        ? 'Set up your campus store and reach the students looking for their next meal.'
        : 'A few details and you’ll have your campus services all in one place.'}
    >
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
            {formError}
          </div>
        )}
        {catalogueError && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800" role="alert">
            {catalogueError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 bg-slate-100/80 p-1.5" role="group" aria-label="Choose account type">
          <button
            type="button"
            aria-pressed={!vendorAccount}
            onClick={() => chooseAccountType('student')}
            className={`min-h-11 rounded-xl px-2.5 text-xs font-bold transition sm:text-sm ${!vendorAccount ? 'bg-white text-navy shadow-sm ring-1 ring-slate-200/80' : 'text-slate-500 hover:text-navy'}`}
          >
            🎓 I am a Student
          </button>
          <button
            type="button"
            aria-pressed={vendorAccount}
            onClick={() => chooseAccountType('vendor')}
            className={`min-h-11 rounded-xl px-2.5 text-xs font-bold transition sm:text-sm ${vendorAccount ? 'bg-white text-navy shadow-sm ring-1 ring-slate-200/80' : 'text-slate-500 hover:text-navy'}`}
          >
            🍲 Food Vendor
          </button>
        </div>

        {errors.account_type && <p className="text-xs text-rose-600" role="alert">{errors.account_type}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <InputField
              name="name"
              label="Full Name"
              placeholder="e.g. Amina Mwakalinga"
              autoComplete="name"
              value={values.name}
              onChange={updateField}
              error={errors.name}
              leading={<UserRound aria-hidden="true" className="size-4" />}
              required
            />
          </div>
          <InputField
            name="email"
            type="email"
            label="Email Address"
            placeholder="you@university.ac.tz"
            autoComplete="email"
            value={values.email}
            onChange={updateField}
            error={errors.email}
            leading={<Mail aria-hidden="true" className="size-4" />}
            required
          />
          <InputField
            name="phone"
            type="tel"
            label="Phone Number"
            placeholder="07XXXXXXXX"
            autoComplete="tel"
            value={values.phone}
            onChange={updateField}
            error={errors.phone}
            leading={<Phone aria-hidden="true" className="size-4" />}
            required
          />

          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="university_id" className="block text-sm font-semibold text-slate-700">Campus / University</label>
            <div className="relative">
              <select
                id="university_id"
                name="university_id"
                value={values.university_id}
                onChange={updateField}
                disabled={universitiesLoading}
                aria-invalid={Boolean(errors.university_id)}
                className={`${selectClass(errors.university_id)} appearance-none pr-10`}
                required
              >
                <option value="">{universitiesLoading ? 'Loading universities…' : 'Select your campus / university'}</option>
                {universities.map((university) => (
                  <option value={university.id} key={university.id}>{university.name}</option>
                ))}
              </select>
              <BookOpen aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            </div>
            {errors.university_id && <p className="text-xs text-rose-600" role="alert">{errors.university_id}</p>}
          </div>

          {vendorAccount ? (
            <>
              <InputField
                name="business_name"
                label="Business / Restaurant Name"
                placeholder="e.g. Neema’s Kitchen"
                autoComplete="organization"
                value={values.business_name}
                onChange={updateField}
                error={errors.business_name}
                required
              />
              <InputField
                name="location_on_campus"
                label="Location on Campus"
                placeholder="e.g. Changarawe Gate"
                value={values.location_on_campus}
                onChange={updateField}
                error={errors.location_on_campus}
                leading={<MapPin aria-hidden="true" className="size-4" />}
                required
              />
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50/75 px-3.5 py-3 text-xs leading-5 text-emerald-900 sm:col-span-2">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white text-emerald">✓</span>
                <p>Your vendor store will go live immediately after Admin verification.</p>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <label htmlFor="programme_id" className="block text-sm font-semibold text-slate-700">
                  Programme <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <select
                  id="programme_id"
                  name="programme_id"
                  value={values.programme_id}
                  onChange={updateField}
                  disabled={!values.university_id || programmesLoading}
                  aria-invalid={Boolean(errors.programme_id)}
                  className={selectClass(errors.programme_id)}
                >
                  <option value="">
                    {programmesLoading ? 'Loading programmes…' : values.university_id ? 'Select programme' : 'Choose university first'}
                  </option>
                  {programmes.map((programme) => (
                    <option value={programme.id} key={programme.id}>{programme.name}</option>
                  ))}
                </select>
                {errors.programme_id && <p className="text-xs text-rose-600" role="alert">{errors.programme_id}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="year_of_study" className="block text-sm font-semibold text-slate-700">Year of Study</label>
                <select
                  id="year_of_study"
                  name="year_of_study"
                  value={values.year_of_study}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.year_of_study)}
                  className={selectClass(errors.year_of_study)}
                  required
                >
                  {[1, 2, 3, 4].map((year) => <option value={year} key={year}>Year {year}</option>)}
                </select>
                {errors.year_of_study && <p className="text-xs text-rose-600" role="alert">{errors.year_of_study}</p>}
              </div>
            </>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordField
            name="password"
            label="Password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={values.password}
            onChange={updateField}
            error={errors.password}
            required
          />
          <PasswordField
            name="password_confirmation"
            label="Confirm Password"
            placeholder="Enter it again"
            autoComplete="new-password"
            value={values.password_confirmation}
            onChange={updateField}
            error={errors.password_confirmation}
            required
          />
        </div>

        <div className="mt-4 mb-5">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-slate-600">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) => {
                setAcceptedTerms(event.target.checked)
                setTermsError('')
              }}
              className="mt-1 size-4 shrink-0 accent-emerald"
              aria-invalid={Boolean(termsError)}
              aria-describedby={termsError ? 'registration-terms-error' : undefined}
            />
            <span>I agree to the Kampasi Terms of Service and Privacy Policy</span>
          </label>
          {termsError && <p id="registration-terms-error" className="mt-1.5 text-xs text-rose-600" role="alert">{termsError}</p>}
        </div>

        <Button
          type="submit"
          className="w-full"
          loading={submitting}
          disabled={universitiesLoading || universities.length === 0}
        >
          Create {vendorAccount ? 'vendor' : 'student'} account
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-emerald hover:text-teal-700">Sign in</Link>
      </p>
    </AuthFrame>
  )
}
