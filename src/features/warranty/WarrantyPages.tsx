import { editorInstance } from '../../content/editor-instance'
import { useSite } from '../../content/content-context'
import { useCopy } from '../../content/content-context'
/* oxlint-disable react/set-state-in-effect -- Session changes start external requests and must clear previously visible private records. */
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ActionLink, EmptyState, PageHeading } from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { ApiError } from '../../services/api'
import { downloadFile, normalizeSearch } from '../../services/storage'
import { useWarranty } from './warranty-context'
import { DEMO_OTP, validPhone } from './service'
import type { Challenge, WarrantyRecord } from './service'

function getStatusLabels(copyText: (key: string) => string) {
  return {
    active: copyText('features.warranty.WarrantyPages.1'),
    pending: copyText('features.warranty.WarrantyPages.2'),
    expired: copyText('features.warranty.WarrantyPages.3'),
  }
}

const dateLabel = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split('-').reverse().join('/') : date
function DemoNotice() {
  const site = useSite()

  const copyText = useCopy()

  return (
    !site.apiUrl && (
      <div
        className="notice-box demo-notice"
        data-cms-node="features.warranty.WarrantyPages.3"
        data-cms-instance="root"
        data-cms-text={'[["copy","features.warranty.WarrantyPages.5"]]'}
      >
        <strong
          data-cms-node="features.warranty.WarrantyPages.1"
          data-cms-instance="root"
          data-cms-text={'[["copy","features.warranty.WarrantyPages.4"]]'}
        >
          {copyText('features.warranty.WarrantyPages.4')}
        </strong>
        {copyText('features.warranty.WarrantyPages.5')}
        <strong data-cms-node="features.warranty.WarrantyPages.2" data-cms-instance="root">
          {DEMO_OTP}
        </strong>
        .
      </div>
    )
  )
}

export function WarrantyPage() {
  const site = useSite()

  const copyText = useCopy()
  const statusLabels = getStatusLabels(copyText)

  const { service, expiresAt, authenticate, signOut } = useWarranty()
  const [phone, setPhone] = useState('')
  const [challenge, setChallenge] = useState<Challenge>()
  const [code, setCode] = useState('')
  const [clock, setClock] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState<WarrantyRecord[]>([])
  const [query, setQuery] = useState('')
  const [listVersion, retryList] = useState(0)
  const abort = useRef<AbortController | null>(null)
  useEffect(() => () => abort.current?.abort(), [])
  useEffect(() => {
    if (!challenge) return
    const interval = setInterval(() => setClock(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [challenge])
  useEffect(() => {
    if (!expiresAt) {
      setRecords([])
      return
    }
    const controller = new AbortController()
    setLoading(true)
    setError('')
    service
      .list(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setRecords(value)
      })
      .catch((cause) => {
        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error ? cause.message : copyText('features.warranty.WarrantyPages.6'),
          )
          if (cause instanceof ApiError && cause.status === 401) {
            authenticate(0)
            setChallenge(undefined)
          }
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [expiresAt, service, listVersion, authenticate, copyText])
  const run = async (action: (signal: AbortSignal) => Promise<void>) => {
    abort.current?.abort()
    const controller = new AbortController()
    abort.current = controller
    setLoading(true)
    setError('')
    try {
      await action(controller.signal)
    } catch (cause) {
      if (!controller.signal.aborted)
        setError(
          cause instanceof Error ? cause.message : copyText('features.warranty.WarrantyPages.7'),
        )
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }
  const start = () =>
    run(async (signal) => {
      if (!validPhone(phone)) throw new Error(copyText('features.warranty.WarrantyPages.8'))
      setChallenge(await service.start(phone.replace(/\s/g, ''), signal))
      setCode('')
      setClock(Date.now())
    })
  const resend = challenge ? Math.max(0, Math.ceil((challenge.resendAt - clock) / 1000)) : 0
  const expired = Boolean(challenge && clock >= challenge.expiresAt)
  const filtered = records.filter((record) =>
    normalizeSearch(`${record.id} ${record.project}`).includes(normalizeSearch(query)),
  )
  return (
    <>
      <PageHeading
        title={copyText('features.warranty.WarrantyPages.9')}
        eyebrow={copyText('features.warranty.WarrantyPages.10')}
        description={copyText('features.warranty.WarrantyPages.11')}
      />
      <section
        className="section container"
        data-cms-node="features.warranty.WarrantyPages.51"
        data-cms-instance="root"
      >
        <DemoNotice />
        {!expiresAt ? (
          <div
            className="editorial-columns warranty-form"
            data-cms-node="features.warranty.WarrantyPages.50"
            data-cms-instance="root"
          >
            <div data-cms-node="features.warranty.WarrantyPages.36" data-cms-instance="root">
              <p
                className="eyebrow"
                data-cms-node="features.warranty.WarrantyPages.32"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.26"]]'}
              >
                {copyText('features.warranty.WarrantyPages.26')}
              </p>
              <h2
                data-cms-node="features.warranty.WarrantyPages.33"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.27"]]'}
              >
                {copyText('features.warranty.WarrantyPages.27')}
              </h2>
              <p
                data-cms-node="features.warranty.WarrantyPages.34"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.28"]]'}
              >
                {copyText('features.warranty.WarrantyPages.28')}
              </p>
              <Icon
                name="shield"
                width={52}
                height={52}
                className="text-primary"
                data-cms-node="features.warranty.WarrantyPages.35"
                data-cms-instance="root"
              />
            </div>
            <form
              className="panel"
              onSubmit={(event) => {
                event.preventDefault()
                if (challenge)
                  void run(async (signal) => {
                    if (!/^\d{6}$/.test(code))
                      throw new Error(copyText('features.warranty.WarrantyPages.40'))
                    authenticate(await service.verify(challenge.id, code, signal))
                  })
                else void start()
              }}
              noValidate
              data-cms-node="features.warranty.WarrantyPages.49"
              data-cms-instance="root"
            >
              {!challenge ? (
                <label
                  className="field"
                  data-cms-node="features.warranty.WarrantyPages.43"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","features.warranty.WarrantyPages.32"]]'}
                >
                  {copyText('features.warranty.WarrantyPages.32')}
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder={copyText('features.warranty.WarrantyPages.33')}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    maxLength={20}
                    data-cms-node="features.warranty.WarrantyPages.42"
                    data-cms-instance="root"
                    data-cms-placeholder={'["copy","features.warranty.WarrantyPages.33"]'}
                  />
                </label>
              ) : (
                <>
                  <p
                    data-cms-node="features.warranty.WarrantyPages.38"
                    data-cms-instance="root"
                    data-cms-text={'[["copy","features.warranty.WarrantyPages.29"]]'}
                  >
                    {copyText('features.warranty.WarrantyPages.29')}{' '}
                    <strong
                      data-cms-node="features.warranty.WarrantyPages.37"
                      data-cms-instance="root"
                    >
                      {phone.replace(/(\d{3})\d+(\d{3})$/, '$1***$2')}
                    </strong>
                  </p>
                  <label
                    className="field"
                    data-cms-node="features.warranty.WarrantyPages.40"
                    data-cms-instance="root"
                    data-cms-text={'[["copy","features.warranty.WarrantyPages.30"]]'}
                  >
                    {copyText('features.warranty.WarrantyPages.30')}
                    <input
                      className="otp-input"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={code}
                      onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                      data-cms-node="features.warranty.WarrantyPages.39"
                      data-cms-instance="root"
                    />
                  </label>
                  <p
                    className="fine-print"
                    role="status"
                    data-cms-node="features.warranty.WarrantyPages.41"
                    data-cms-instance="root"
                  >
                    {expired
                      ? copyText('features.warranty.WarrantyPages.31')
                      : copyText('features.warranty.WarrantyPages.extra1').replaceAll(
                          '{0}',
                          String(Math.max(0, Math.ceil((challenge.expiresAt - clock) / 1000))),
                        )}
                  </p>
                </>
              )}
              {error && (
                <p
                  className="error-message"
                  role="alert"
                  data-cms-node="features.warranty.WarrantyPages.44"
                  data-cms-instance="root"
                >
                  {error}
                </p>
              )}
              <div
                className="button-group"
                data-cms-node="features.warranty.WarrantyPages.48"
                data-cms-instance="root"
              >
                <button
                  type="submit"
                  className="button"
                  disabled={loading || (Boolean(challenge) && expired)}
                  data-cms-node="features.warranty.WarrantyPages.45"
                  data-cms-instance="root"
                >
                  {loading
                    ? copyText('features.warranty.WarrantyPages.37')
                    : challenge
                      ? copyText('features.warranty.WarrantyPages.36')
                      : site.apiUrl
                        ? copyText('features.warranty.WarrantyPages.35')
                        : copyText('features.warranty.WarrantyPages.34')}
                </button>
                {challenge && (
                  <>
                    <button
                      type="button"
                      className="text-button"
                      disabled={loading || resend > 0}
                      onClick={() => void start()}
                      data-cms-node="features.warranty.WarrantyPages.46"
                      data-cms-instance="root"
                    >
                      {resend
                        ? copyText('features.warranty.WarrantyPages.extra2').replaceAll(
                            '{0}',
                            String(resend),
                          )
                        : copyText('features.warranty.WarrantyPages.38')}
                    </button>
                    <button
                      type="button"
                      className="text-button"
                      disabled={loading}
                      onClick={() => {
                        setChallenge(undefined)
                        setError('')
                        setCode('')
                      }}
                      data-cms-node="features.warranty.WarrantyPages.47"
                      data-cms-instance="root"
                      data-cms-text={'[["copy","features.warranty.WarrantyPages.39"]]'}
                    >
                      {copyText('features.warranty.WarrantyPages.39')}
                    </button>
                  </>
                )}
              </div>
            </form>
          </div>
        ) : (
          <>
            <div
              className="section-heading"
              data-cms-node="features.warranty.WarrantyPages.8"
              data-cms-instance="root"
            >
              <div data-cms-node="features.warranty.WarrantyPages.6" data-cms-instance="root">
                <p
                  className="eyebrow"
                  data-cms-node="features.warranty.WarrantyPages.4"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","features.warranty.WarrantyPages.12"]]'}
                >
                  {copyText('features.warranty.WarrantyPages.12')}
                </p>
                <h2
                  data-cms-node="features.warranty.WarrantyPages.5"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","features.warranty.WarrantyPages.13"]]'}
                >
                  {copyText('features.warranty.WarrantyPages.13')}
                </h2>
              </div>
              <button
                className="button outline"
                type="button"
                disabled={loading}
                onClick={() =>
                  void run(async () => {
                    try {
                      await signOut()
                    } finally {
                      setChallenge(undefined)
                      setCode('')
                    }
                  })
                }
                data-cms-node="features.warranty.WarrantyPages.7"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.14"]]'}
              >
                {copyText('features.warranty.WarrantyPages.14')}
              </button>
            </div>
            <label
              className="field search-inline"
              data-cms-node="features.warranty.WarrantyPages.10"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.warranty.WarrantyPages.15"]]'}
            >
              {copyText('features.warranty.WarrantyPages.15')}
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                data-cms-node="features.warranty.WarrantyPages.9"
                data-cms-instance="root"
              />
            </label>
            {error && (
              <div
                className="error-message"
                role="alert"
                data-cms-node="features.warranty.WarrantyPages.13"
                data-cms-instance="root"
              >
                <p data-cms-node="features.warranty.WarrantyPages.11" data-cms-instance="root">
                  {error}
                </p>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => retryList((current) => current + 1)}
                  data-cms-node="features.warranty.WarrantyPages.12"
                  data-cms-instance="root"
                  data-cms-text={'[["copy","features.warranty.WarrantyPages.16"]]'}
                >
                  {copyText('features.warranty.WarrantyPages.16')}
                </button>
              </div>
            )}
            {loading ? (
              <p
                role="status"
                data-cms-node="features.warranty.WarrantyPages.31"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.25"]]'}
              >
                {copyText('features.warranty.WarrantyPages.25')}
              </p>
            ) : filtered.length ? (
              <div
                className="table-scroll"
                data-cms-node="features.warranty.WarrantyPages.30"
                data-cms-instance="root"
              >
                <table data-cms-node="features.warranty.WarrantyPages.29" data-cms-instance="root">
                  <thead
                    data-cms-node="features.warranty.WarrantyPages.20"
                    data-cms-instance="root"
                  >
                    <tr data-cms-node="features.warranty.WarrantyPages.19" data-cms-instance="root">
                      <th
                        data-cms-node="features.warranty.WarrantyPages.14"
                        data-cms-instance="root"
                        data-cms-text={'[["copy","features.warranty.WarrantyPages.19"]]'}
                      >
                        {copyText('features.warranty.WarrantyPages.19')}
                      </th>
                      <th
                        data-cms-node="features.warranty.WarrantyPages.15"
                        data-cms-instance="root"
                        data-cms-text={'[["copy","features.warranty.WarrantyPages.20"]]'}
                      >
                        {copyText('features.warranty.WarrantyPages.20')}
                      </th>
                      <th
                        data-cms-node="features.warranty.WarrantyPages.16"
                        data-cms-instance="root"
                        data-cms-text={'[["copy","features.warranty.WarrantyPages.21"]]'}
                      >
                        {copyText('features.warranty.WarrantyPages.21')}
                      </th>
                      <th
                        data-cms-node="features.warranty.WarrantyPages.17"
                        data-cms-instance="root"
                        data-cms-text={'[["copy","features.warranty.WarrantyPages.22"]]'}
                      >
                        {copyText('features.warranty.WarrantyPages.22')}
                      </th>
                      <th
                        data-cms-node="features.warranty.WarrantyPages.18"
                        data-cms-instance="root"
                        data-cms-text={'[["copy","features.warranty.WarrantyPages.23"]]'}
                      >
                        {copyText('features.warranty.WarrantyPages.23')}
                      </th>
                    </tr>
                  </thead>
                  <tbody
                    data-cms-node="features.warranty.WarrantyPages.28"
                    data-cms-instance="root"
                  >
                    {filtered.map((record) => (
                      <tr
                        key={record.id}
                        data-cms-node="features.warranty.WarrantyPages.27"
                        data-cms-instance={editorInstance(record)}
                      >
                        <td
                          data-cms-node="features.warranty.WarrantyPages.21"
                          data-cms-instance={editorInstance(record)}
                        >
                          {record.id}
                        </td>
                        <td
                          data-cms-node="features.warranty.WarrantyPages.22"
                          data-cms-instance={editorInstance(record)}
                        >
                          {record.project}
                        </td>
                        <td
                          data-cms-node="features.warranty.WarrantyPages.23"
                          data-cms-instance={editorInstance(record)}
                        >
                          {dateLabel(record.start)} – {dateLabel(record.end)}
                        </td>
                        <td
                          data-cms-node="features.warranty.WarrantyPages.25"
                          data-cms-instance={editorInstance(record)}
                        >
                          <span
                            className={`status ${record.status}`}
                            data-cms-node="features.warranty.WarrantyPages.24"
                            data-cms-instance={editorInstance(record)}
                          >
                            {statusLabels[record.status]}
                          </span>
                        </td>
                        <td
                          data-cms-node="features.warranty.WarrantyPages.26"
                          data-cms-instance={editorInstance(record)}
                        >
                          <Link
                            className="text-button"
                            to={`/bao-hanh/phieu/${record.id}`}
                            data-cms-node="features.warranty.WarrantyPages.88"
                            data-cms-instance={editorInstance(record)}
                            data-cms-text={'[["copy","features.warranty.WarrantyPages.24"]]'}
                          >
                            {copyText('features.warranty.WarrantyPages.24')}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title={copyText('features.warranty.WarrantyPages.18')}>
                {copyText('features.warranty.WarrantyPages.17')}
              </EmptyState>
            )}
          </>
        )}
      </section>
    </>
  )
}

export function WarrantyDetail() {
  const site = useSite()

  const copyText = useCopy()
  const statusLabels = getStatusLabels(copyText)

  const { id } = useParams()
  const { service, expiresAt, authenticate } = useWarranty()
  const [record, setRecord] = useState<WarrantyRecord>()
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [message, setMessage] = useState('')
  const [feedback, setFeedback] = useState('')
  const [sending, setSending] = useState(false)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    if (!expiresAt || !id) {
      setRecord(undefined)
      return
    }
    const abort = new AbortController()
    setError('')
    setRecord(undefined)
    service
      .detail(id, abort.signal)
      .then(setRecord)
      .catch((cause) => {
        if (!abort.signal.aborted) {
          setError(
            cause instanceof Error ? cause.message : copyText('features.warranty.WarrantyPages.41'),
          )
          if (cause instanceof ApiError && cause.status === 401) authenticate(0)
        }
      })
    return () => abort.abort()
  }, [id, expiresAt, service, retry, authenticate, copyText])
  if (!expiresAt)
    return (
      <section
        className="section container"
        data-cms-node="features.warranty.WarrantyPages.52"
        data-cms-instance="root"
      >
        <EmptyState
          title={copyText('features.warranty.WarrantyPages.43')}
          to={copyText('features.warranty.WarrantyPages.extra3')}
          action={copyText('features.warranty.WarrantyPages.44')}
        >
          {copyText('features.warranty.WarrantyPages.42')}
        </EmptyState>
      </section>
    )
  return (
    <>
      <PageHeading
        title={record?.project || copyText('features.warranty.WarrantyPages.45')}
        eyebrow={id}
        parent={{
          label: copyText('features.warranty.WarrantyPages.46'),
          to: copyText('features.warranty.WarrantyPages.extra4'),
        }}
      />
      <section
        className="section container"
        data-cms-node="features.warranty.WarrantyPages.87"
        data-cms-instance="root"
      >
        <DemoNotice />
        {error ? (
          <div
            className="notice-box"
            role="alert"
            data-cms-node="features.warranty.WarrantyPages.85"
            data-cms-instance="root"
          >
            <p data-cms-node="features.warranty.WarrantyPages.83" data-cms-instance="root">
              {error}
            </p>
            <button
              type="button"
              className="button outline"
              onClick={() => setRetry(retry + 1)}
              data-cms-node="features.warranty.WarrantyPages.84"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.warranty.WarrantyPages.62"]]'}
            >
              {copyText('features.warranty.WarrantyPages.62')}
            </button>
          </div>
        ) : !record ? (
          <p
            role="status"
            data-cms-node="features.warranty.WarrantyPages.82"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.warranty.WarrantyPages.61"]]'}
          >
            {copyText('features.warranty.WarrantyPages.61')}
          </p>
        ) : (
          <div
            className="editorial-columns"
            data-cms-node="features.warranty.WarrantyPages.81"
            data-cms-instance="root"
          >
            <div data-cms-node="features.warranty.WarrantyPages.73" data-cms-instance="root">
              <span
                className={`status ${record.status}`}
                data-cms-node="features.warranty.WarrantyPages.53"
                data-cms-instance="root"
              >
                {statusLabels[record.status]}
              </span>
              <h2 data-cms-node="features.warranty.WarrantyPages.54" data-cms-instance="root">
                {record.id}
              </h2>
              <dl
                className="details-list"
                data-cms-node="features.warranty.WarrantyPages.67"
                data-cms-instance="root"
              >
                <div data-cms-node="features.warranty.WarrantyPages.57" data-cms-instance="root">
                  <dt
                    data-cms-node="features.warranty.WarrantyPages.55"
                    data-cms-instance="root"
                    data-cms-text={'[["copy","features.warranty.WarrantyPages.47"]]'}
                  >
                    {copyText('features.warranty.WarrantyPages.47')}
                  </dt>
                  <dd data-cms-node="features.warranty.WarrantyPages.56" data-cms-instance="root">
                    {record.project}
                  </dd>
                </div>
                <div data-cms-node="features.warranty.WarrantyPages.60" data-cms-instance="root">
                  <dt
                    data-cms-node="features.warranty.WarrantyPages.58"
                    data-cms-instance="root"
                    data-cms-text={'[["copy","features.warranty.WarrantyPages.48"]]'}
                  >
                    {copyText('features.warranty.WarrantyPages.48')}
                  </dt>
                  <dd data-cms-node="features.warranty.WarrantyPages.59" data-cms-instance="root">
                    {record.address}
                  </dd>
                </div>
                <div data-cms-node="features.warranty.WarrantyPages.63" data-cms-instance="root">
                  <dt
                    data-cms-node="features.warranty.WarrantyPages.61"
                    data-cms-instance="root"
                    data-cms-text={'[["copy","features.warranty.WarrantyPages.49"]]'}
                  >
                    {copyText('features.warranty.WarrantyPages.49')}
                  </dt>
                  <dd data-cms-node="features.warranty.WarrantyPages.62" data-cms-instance="root">
                    {record.branch}
                  </dd>
                </div>
                <div data-cms-node="features.warranty.WarrantyPages.66" data-cms-instance="root">
                  <dt
                    data-cms-node="features.warranty.WarrantyPages.64"
                    data-cms-instance="root"
                    data-cms-text={'[["copy","features.warranty.WarrantyPages.50"]]'}
                  >
                    {copyText('features.warranty.WarrantyPages.50')}
                  </dt>
                  <dd data-cms-node="features.warranty.WarrantyPages.65" data-cms-instance="root">
                    {dateLabel(record.start)} – {dateLabel(record.end)}
                  </dd>
                </div>
              </dl>
              <h3
                data-cms-node="features.warranty.WarrantyPages.68"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.51"]]'}
              >
                {copyText('features.warranty.WarrantyPages.51')}
              </h3>
              <ul data-cms-node="features.warranty.WarrantyPages.70" data-cms-instance="root">
                {record.materials.map((material) => (
                  <li
                    key={material}
                    data-cms-node="features.warranty.WarrantyPages.69"
                    data-cms-instance={editorInstance(material)}
                  >
                    {material}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="button outline"
                onClick={() => downloadFile(`${record.id}.json`, JSON.stringify(record, null, 2))}
                data-cms-node="features.warranty.WarrantyPages.72"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.52"]]'}
              >
                <Icon
                  name="download"
                  width={18}
                  data-cms-node="features.warranty.WarrantyPages.71"
                  data-cms-instance="root"
                />
                {copyText('features.warranty.WarrantyPages.52')}
              </button>
            </div>
            <form
              className="panel"
              onSubmit={async (event) => {
                event.preventDefault()
                setFeedback('')
                if (message.trim().length < 10) {
                  setFeedback(copyText('features.warranty.WarrantyPages.59'))
                  return
                }
                controller.current?.abort()
                const abort = new AbortController()
                controller.current = abort
                setSending(true)
                try {
                  const reference = await service.support(record.id, message.trim(), abort.signal)
                  setFeedback(
                    site.apiUrl
                      ? copyText('features.warranty.WarrantyPages.extra5').replaceAll(
                          '{0}',
                          String(reference),
                        )
                      : reference,
                  )
                } catch (cause) {
                  if (!abort.signal.aborted)
                    setFeedback(
                      cause instanceof Error
                        ? cause.message
                        : copyText('features.warranty.WarrantyPages.60'),
                    )
                } finally {
                  if (!abort.signal.aborted) setSending(false)
                }
              }}
              data-cms-node="features.warranty.WarrantyPages.80"
              data-cms-instance="root"
            >
              <p
                className="eyebrow"
                data-cms-node="features.warranty.WarrantyPages.74"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.53"]]'}
              >
                {copyText('features.warranty.WarrantyPages.53')}
              </p>
              <h2
                data-cms-node="features.warranty.WarrantyPages.75"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.54"]]'}
              >
                {copyText('features.warranty.WarrantyPages.54')}
              </h2>
              <label
                className="field"
                data-cms-node="features.warranty.WarrantyPages.77"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.warranty.WarrantyPages.55"]]'}
              >
                {copyText('features.warranty.WarrantyPages.55')}
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={6}
                  data-cms-node="features.warranty.WarrantyPages.76"
                  data-cms-instance="root"
                />
              </label>
              {feedback && (
                <p
                  role="status"
                  className="notice-box"
                  data-cms-node="features.warranty.WarrantyPages.78"
                  data-cms-instance="root"
                >
                  {feedback}
                </p>
              )}
              <button
                className="button"
                type="submit"
                disabled={sending}
                data-cms-node="features.warranty.WarrantyPages.79"
                data-cms-instance="root"
              >
                {sending
                  ? copyText('features.warranty.WarrantyPages.58')
                  : site.apiUrl
                    ? copyText('features.warranty.WarrantyPages.57')
                    : copyText('features.warranty.WarrantyPages.56')}
              </button>
            </form>
          </div>
        )}
        <div
          className="button-group"
          data-cms-node="features.warranty.WarrantyPages.86"
          data-cms-instance="root"
        >
          <ActionLink
            to={copyText('features.warranty.WarrantyPages.extra6')}
            variant="outline"
            data-cms-node="features.warranty.WarrantyPages.89"
            data-cms-instance="root"
            data-cms-text={'[["copy","features.warranty.WarrantyPages.63"]]'}
            data-cms-link={'["copy","features.warranty.WarrantyPages.extra6"]'}
          >
            {copyText('features.warranty.WarrantyPages.63')}
          </ActionLink>
        </div>
      </section>
    </>
  )
}
