import { ArrowRight, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { InputField } from '../../../components/ui/InputField'
import { PasswordField } from '../../../components/ui/PasswordField'
import { useAuth } from '../../../hooks/useAuth'
import { getDefaultRoute } from '../../../app/routes/roleRouting'
import { AuthFrame } from '../components/AuthFrame'

function getErrorMessage(error) {
  if (error.response?.status === 401) return 'That email, phone number or password doesn’t look right.'
  return error.response?.data?.message ?? 'We couldn’t sign you in. Please try again.'
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ login: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setErrors((current) => ({ ...current, [event.target.name]: undefined }))
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrors({})
    setFormError('')
    setSubmitting(true)
    try {
      const user = await login(values)
      navigate(getDefaultRoute(user), { replace: true })
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(Object.fromEntries(
          Object.entries(error.response.data.errors ?? {}).map(([key, messages]) => [key, messages[0]]),
        ))
      } else {
        setFormError(getErrorMessage(error))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthFrame
      eyebrow="Welcome back"
      title="Sign in to Kampasi"
      description="Your campus life is waiting. Pick up right where you left off."
      showLegalNotice={false}
    >
      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
            {formError}
          </div>
        )}
        <InputField
          name="login"
          label="Email or Phone Number"
          placeholder="name@university.ac.tz or 07XXXXXXXX"
          autoComplete="username"
          value={values.login}
          onChange={updateField}
          error={errors.login}
          leading={<Mail aria-hidden="true" className="size-4" />}
          required
        />
        <PasswordField
          name="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={values.password}
          onChange={updateField}
          error={errors.password}
          required
        />
        <div className="-mt-2 flex justify-end">
          <a
            href="mailto:support@kampasi.co.tz?subject=Kampasi%20password%20reset"
            className="text-xs font-semibold text-emerald transition hover:text-teal-700"
          >
            Forgot password?
          </a>
        </div>
        <Button type="submit" className="w-full" loading={submitting}>
          {submitting
            ? 'Signing in…'
            : <>Sign In <ArrowRight aria-hidden="true" className="size-4" /></>}
        </Button>
        <p className="mt-4 text-center text-xs leading-5 text-slate-500">
          By continuing, you agree to Kampasi&apos;s{' '}
          <a
            href="mailto:support@kampasi.co.tz?subject=Kampasi%20Terms%20of%20Service"
            className="font-semibold text-emerald underline decoration-emerald/30 underline-offset-2 hover:text-teal-700"
          >
            Terms of Service
          </a>{' '}
          and{' '}
          <a
            href="mailto:support@kampasi.co.tz?subject=Kampasi%20Privacy%20Policy"
            className="font-semibold text-emerald underline decoration-emerald/30 underline-offset-2 hover:text-teal-700"
          >
            Privacy Policy
          </a>.
        </p>
      </form>

      <p className="mt-7 text-center text-sm text-slate-500">
        New to Kampasi?{' '}
        <Link to="/register" className="font-bold text-emerald hover:text-teal-700">
          Create your student account
        </Link>
      </p>
    </AuthFrame>
  )
}
