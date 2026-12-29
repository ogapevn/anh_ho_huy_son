import { useSite } from '../content/content-context'
import { useCopy } from '../content/content-context'
import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeading, Picture } from '../components/content/Shared'
import { sendInquiry } from '../services/api'
import { downloadFile } from '../services/storage'
import { validPhone } from '../features/warranty/service'

export default function Contact() {
  const site = useSite()

  const copyText = useCopy()

  const [params] = useSearchParams()
  const [topic, setTopic] = useState(params.get('chu-de') || copyText('pages.Contact.1'))
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  return (
    <>
      <PageHeading
        title={copyText('pages.Contact.2')}
        eyebrow={copyText('pages.Contact.3')}
        description={copyText('pages.Contact.4')}
      />
      <section
        className="section container"
        data-cms-node="pages.Contact.33"
        data-cms-instance="root"
      >
        <div className="contact-layout" data-cms-node="pages.Contact.32" data-cms-instance="root">
          <aside data-cms-node="pages.Contact.9" data-cms-instance="root">
            <Picture
              name={copyText('pages.Contact.5')}
              alt={copyText('pages.Contact.6')}
              data-cms-node="pages.Contact.1"
              data-cms-instance="root"
              data-cms-image={'["copy","pages.Contact.5"]'}
              data-cms-alt={'["copy","pages.Contact.6"]'}
            />
            <h2
              data-cms-node="pages.Contact.3"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Contact.7"],["copy","pages.Contact.8"]]'}
            >
              {copyText('pages.Contact.7')}
              <br data-cms-node="pages.Contact.2" data-cms-instance="root" />
              {copyText('pages.Contact.8')}
            </h2>
            <p
              data-cms-node="pages.Contact.4"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Contact.9"]]'}
            >
              {copyText('pages.Contact.9')}
            </p>
            {site.contactEmail && (
              <a
                className="contact-link"
                href={`mailto:${site.contactEmail}`}
                data-cms-node="pages.Contact.5"
                data-cms-instance="root"
              >
                {site.contactEmail}
              </a>
            )}
            {site.contactPhone && (
              <a
                className="contact-link"
                href={`tel:${site.contactPhone.replace(/[^+\d]/g, '')}`}
                data-cms-node="pages.Contact.6"
                data-cms-instance="root"
              >
                {site.contactPhone}
              </a>
            )}
            {site.contactAddress && (
              <p data-cms-node="pages.Contact.7" data-cms-instance="root">
                {site.contactAddress}
              </p>
            )}
            <p className="fine-print" data-cms-node="pages.Contact.8" data-cms-instance="root">
              {site.apiUrl ? copyText('pages.Contact.11') : copyText('pages.Contact.10')}
            </p>
          </aside>
          <form
            className="panel contact-form"
            onSubmit={async (event) => {
              event.preventDefault()
              setStatus('')
              setError('')
              const data = new FormData(event.currentTarget)
              const text = (key: string) => String(data.get(key) || '').trim()
              if (text('website')) return
              const input = {
                name: text('name'),
                phone: text('phone').replace(/\s/g, ''),
                email: text('email'),
                topic: topic.trim(),
                message: text('message'),
                consent: data.get('consent') === 'on',
              }
              if (
                input.name.length < 2 ||
                !validPhone(input.phone) ||
                input.message.length < 10 ||
                !input.consent ||
                !input.topic
              ) {
                setError(copyText('pages.Contact.25'))
                return
              }
              if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
                setError(copyText('pages.Contact.26'))
                return
              }
              if (!site.apiUrl) {
                downloadFile(
                  'minolux-yeu-cau-tu-van.json',
                  JSON.stringify({ ...input, status: copyText('pages.Contact.27') }, null, 2),
                )
                setStatus(copyText('pages.Contact.28'))
                return
              }
              controller.current?.abort()
              const abort = new AbortController()
              controller.current = abort
              setLoading(true)
              try {
                const reference = await sendInquiry(input, abort.signal)
                if (!abort.signal.aborted)
                  setStatus(copyText('pages.Contact.extra2').replaceAll('{0}', String(reference)))
              } catch (cause) {
                if (!abort.signal.aborted)
                  setError(cause instanceof Error ? cause.message : copyText('pages.Contact.29'))
              } finally {
                if (!abort.signal.aborted) setLoading(false)
              }
            }}
            data-cms-node="pages.Contact.31"
            data-cms-instance="root"
          >
            <h2
              data-cms-node="pages.Contact.10"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Contact.12"]]'}
            >
              {copyText('pages.Contact.12')}
            </h2>
            <div className="form-grid" data-cms-node="pages.Contact.19" data-cms-instance="root">
              <label
                className="field"
                data-cms-node="pages.Contact.12"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Contact.13"]]'}
              >
                {copyText('pages.Contact.13')}
                <input
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  data-cms-node="pages.Contact.11"
                  data-cms-instance="root"
                />
              </label>
              <label
                className="field"
                data-cms-node="pages.Contact.14"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Contact.14"]]'}
              >
                {copyText('pages.Contact.14')}
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={20}
                  data-cms-node="pages.Contact.13"
                  data-cms-instance="root"
                />
              </label>
              <label
                className="field"
                data-cms-node="pages.Contact.16"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Contact.15"]]'}
              >
                {copyText('pages.Contact.15')}
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={150}
                  data-cms-node="pages.Contact.15"
                  data-cms-instance="root"
                />
              </label>
              <label
                className="field"
                data-cms-node="pages.Contact.18"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Contact.16"]]'}
              >
                {copyText('pages.Contact.16')}
                <input
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  required
                  maxLength={150}
                  data-cms-node="pages.Contact.17"
                  data-cms-instance="root"
                />
              </label>
            </div>
            <label
              className="field"
              data-cms-node="pages.Contact.21"
              data-cms-instance="root"
              data-cms-text={'[["copy","pages.Contact.17"]]'}
            >
              {copyText('pages.Contact.17')}
              <textarea
                name="message"
                rows={6}
                required
                minLength={10}
                maxLength={3000}
                placeholder={copyText('pages.Contact.18')}
                data-cms-node="pages.Contact.20"
                data-cms-instance="root"
                data-cms-placeholder={'["copy","pages.Contact.18"]'}
              />
            </label>
            <div
              className="honeypot"
              aria-hidden="true"
              data-cms-node="pages.Contact.24"
              data-cms-instance="root"
            >
              <label
                data-cms-node="pages.Contact.23"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Contact.19"]]'}
              >
                {copyText('pages.Contact.19')}
                <input
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  data-cms-node="pages.Contact.22"
                  data-cms-instance="root"
                />
              </label>
            </div>
            <label
              className="checkbox-field"
              data-cms-node="pages.Contact.27"
              data-cms-instance="root"
            >
              <input
                name="consent"
                type="checkbox"
                required
                data-cms-node="pages.Contact.25"
                data-cms-instance="root"
              />
              <span
                data-cms-node="pages.Contact.26"
                data-cms-instance="root"
                data-cms-text={'[["copy","pages.Contact.20"]]'}
              >
                {copyText('pages.Contact.20')}{' '}
                <Link
                  to={copyText('pages.Contact.extra1')}
                  data-cms-node="pages.Contact.34"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","pages.Contact.21"]]'}
                  data-cms-link={'["copy","pages.Contact.extra1"]'}
                >
                  {copyText('pages.Contact.21')}
                </Link>
                .
              </span>
            </label>
            {error && (
              <p
                className="error-message"
                role="alert"
                data-cms-node="pages.Contact.28"
                data-cms-instance="root"
              >
                {error}
              </p>
            )}
            {status && (
              <p
                className="notice-box"
                role="status"
                data-cms-node="pages.Contact.29"
                data-cms-instance="root"
              >
                {status}
              </p>
            )}
            <button
              className="button"
              type="submit"
              disabled={loading}
              data-cms-node="pages.Contact.30"
              data-cms-instance="root"
            >
              {loading
                ? copyText('pages.Contact.24')
                : site.apiUrl
                  ? copyText('pages.Contact.23')
                  : copyText('pages.Contact.22')}
            </button>
          </form>
        </div>
      </section>
    </>
  )
}
