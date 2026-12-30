import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { InputField } from './InputField'

export function PasswordField({ name = 'password', label = 'Password', ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <InputField
      name={name}
      label={label}
      type={visible ? 'text' : 'password'}
      leading={<LockKeyhole aria-hidden="true" className="size-4" />}
      trailing={(
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="rounded-md p-1 text-slate-400 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible
            ? <EyeOff aria-hidden="true" className="size-4" />
            : <Eye aria-hidden="true" className="size-4" />}
        </button>
      )}
      {...props}
    />
  )
}
