import { useState } from 'react'
import type { FormEvent } from 'react'
import { brand } from '../config/brand'
import './InquiryForm.css'

export default function InquiryForm() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') || '').trim()
    const email = String(form.get('email') || '').trim()
    const message = String(form.get('message') || '').trim()
    const nextErrors: Record<string, string> = {}
    if (!name) nextErrors.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Please enter a valid email.'
    if (message.length < 10) nextErrors.message = 'Please add at least 10 characters.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setStatus('error')
      return
    }
    setStatus('loading')
    window.setTimeout(() => setStatus('success'), 700)
  }

  return (
    <form className="inquiry-form" onSubmit={submit} noValidate>
      <label>Name<input name="name" aria-invalid={!!errors.name} /><small>{errors.name}</small></label>
      <label>Email<input name="email" type="email" aria-invalid={!!errors.email} /><small>{errors.email}</small></label>
      <label>What do you need?<textarea name="message" aria-invalid={!!errors.message} /><small>{errors.message}</small></label>
      <button type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Sending…' : brand.form.submitLabel}</button>
      {status === 'success' && <p className="form-success" role="status">{brand.form.successMessage}</p>}
      {status === 'error' && <p className="form-error" role="alert">{brand.form.errorMessage}</p>}
    </form>
  )
}
