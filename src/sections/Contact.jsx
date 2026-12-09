import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { LuxeButton } from '../components/Magnetic'
import SectionHeader from '../components/SectionHeader'
import { contact } from '../content/site'

function Field({ label, children, className = '' }) {
  return (
    <label className={`group block ${className}`}>
      <span className="eyebrow text-[0.6rem] text-ivory/55 transition-colors group-focus-within:text-brass">{label}</span>
      {children}
    </label>
  )
}

const input =
  'mt-3 w-full border-0 border-b border-ivory/25 bg-transparent pb-3 text-[1.05rem] text-ivory placeholder:text-ivory/30 transition-colors focus:border-brass focus:outline-none focus-visible:outline-none'

export default function Contact() {
  const [status, setStatus] = useState('idle')
  const live = Boolean(contact.endpoint)

  async function submit(e) {
    e.preventDefault()
    if (!live) return
    setStatus('sending')
    try {
      const data = Object.fromEntries(new FormData(e.currentTarget))
      const res = await fetch(contact.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="enquire" data-nav-theme="dark" className="grain grain-light relative bg-forest-ink py-28 text-ivory md:py-44">
      <div className="mx-auto grid max-w-[1400px] gap-20 px-6 md:px-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader chapter={contact.chapter} label={contact.label} title={contact.title} intro={contact.intro} dark />
        </div>
        <form onSubmit={submit} data-reveal className="grid gap-10 sm:grid-cols-2 lg:col-span-6 lg:col-start-7" noValidate={!live}>
          <Field label="Full name">
            <input name="name" required autoComplete="name" className={input} placeholder="Your name" />
          </Field>
          <Field label="Email">
            <input name="email" type="email" required autoComplete="email" className={input} placeholder="you@example.com" />
          </Field>
          <Field label="Phone (optional)">
            <input name="phone" type="tel" autoComplete="tel" className={input} placeholder="+91" />
          </Field>
          <Field label="I am interested in">
            <select name="interest" defaultValue="" className={`${input} appearance-none text-ivory/80`}>
              <option value="" disabled className="text-forest">Choose one</option>
              {contact.interests.map((o) => (
                <option key={o} value={o} className="text-forest">{o}</option>
              ))}
            </select>
          </Field>
          <Field label="Message" className="sm:col-span-2">
            <textarea name="message" rows={4} className={`${input} resize-none`} placeholder="Tell us a little about what you have in mind" />
          </Field>
          <div className="flex flex-col items-start gap-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <p role="status" className="max-w-sm text-sm leading-relaxed text-ivory/60">
              {status === 'sent' ? contact.successMessage : status === 'error' ? 'Something went wrong. Please try again shortly.' : !live ? contact.pendingMessage : ''}
            </p>
            <LuxeButton type="submit" tone="brass" disabled={!live || status === 'sending' || status === 'sent'} icon={<ArrowRight size={14} strokeWidth={1.5} />}>
              {!live ? 'Enquiries opening soon' : status === 'sending' ? 'Sending…' : 'Send enquiry'}
            </LuxeButton>
          </div>
        </form>
      </div>
    </section>
  )
}
