import { editorInstance } from '../../content/editor-instance'
import { useCopy, useContent, useContentPreview } from '../../content/content-context'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { usePreferences } from '../../app/preferences-context'
import { ActionLink, PageHeading, Picture } from '../../components/content/Shared'
import { Icon } from '../../components/ui/Icon'
import { downloadFile, isRecord, readStored, writeStored } from '../../services/storage'
import { calculatePaint, defaultInput } from './logic'
import type { CalculatorInput, Estimate } from './logic'

const numberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })
function isCalculatorInput(value: unknown): value is CalculatorInput {
  if (!isRecord(value) || !['direct', 'floor'].includes(String(value.mode))) return false
  return Object.entries(defaultInput).every(([key, item]) => typeof value[key] === typeof item)
}

export default function Calculator() {
  const storageKey = useContentPreview() ? 'minolux.preview.calculator' : 'minolux.calculator'
  const { settings } = useContent()
  const copyText = useCopy()

  const [input, setInput] = useState<CalculatorInput>(settings.calculator)
  const [result, setResult] = useState<Estimate>()
  const [error, setError] = useState('')
  const resultRef = useRef<HTMLDivElement>(null)
  const { notify } = usePreferences()
  const update = <K extends keyof CalculatorInput>(key: K, value: CalculatorInput[K]) => {
    setInput((current) => ({ ...current, [key]: value }))
    setResult(undefined)
    setError('')
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    try {
      setResult(calculatePaint(input))
      setError('')
      requestAnimationFrame(() => resultRef.current?.focus())
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : copyText('features.calculator.Calculator.1'),
      )
    }
  }
  const numberField = (key: keyof CalculatorInput, label: string, help?: string, step = 'any') => (
    <label
      className="field"
      key={key}
      data-cms-node="features.calculator.Calculator.3"
      data-cms-instance="root"
    >
      {label}
      <input
        type="number"
        value={
          typeof input[key] === 'number' && Number.isFinite(input[key]) ? String(input[key]) : ''
        }
        min={key === 'openings' || key === 'wastePercent' ? 0 : 0.01}
        step={step}
        inputMode="decimal"
        onChange={(event) =>
          update(key, event.target.value === '' ? Number.NaN : Number(event.target.value))
        }
        aria-describedby={help ? `help-${key}` : undefined}
        data-cms-node="features.calculator.Calculator.1"
        data-cms-instance="root"
      />
      {help && (
        <small
          id={`help-${key}`}
          data-cms-node="features.calculator.Calculator.2"
          data-cms-instance="root"
        >
          {help}
        </small>
      )}
    </label>
  )
  return (
    <>
      <PageHeading
        title={copyText('features.calculator.Calculator.2')}
        eyebrow={copyText('features.calculator.Calculator.3')}
        description={copyText('features.calculator.Calculator.4')}
      />
      <section
        className="section container"
        data-cms-node="features.calculator.Calculator.53"
        data-cms-instance="root"
      >
        <div
          className="calculator-layout"
          data-cms-node="features.calculator.Calculator.52"
          data-cms-instance="root"
        >
          <form
            onSubmit={submit}
            noValidate
            data-cms-node="features.calculator.Calculator.22"
            data-cms-instance="root"
          >
            <p
              className="eyebrow"
              data-cms-node="features.calculator.Calculator.4"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.calculator.Calculator.5"]]'}
            >
              {copyText('features.calculator.Calculator.5')}
            </p>
            <div
              className="chips tabs"
              data-cms-node="features.calculator.Calculator.7"
              data-cms-instance="root"
            >
              <button
                type="button"
                aria-pressed={input.mode === 'direct'}
                onClick={() => update('mode', 'direct')}
                data-cms-node="features.calculator.Calculator.5"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.6"]]'}
              >
                {copyText('features.calculator.Calculator.6')}
              </button>
              <button
                type="button"
                aria-pressed={input.mode === 'floor'}
                onClick={() => update('mode', 'floor')}
                data-cms-node="features.calculator.Calculator.6"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.7"]]'}
              >
                {copyText('features.calculator.Calculator.7')}
              </button>
            </div>
            <div
              className="form-grid"
              data-cms-node="features.calculator.Calculator.10"
              data-cms-instance="root"
            >
              {numberField(
                'area',
                input.mode === 'direct'
                  ? copyText('features.calculator.Calculator.9')
                  : copyText('features.calculator.Calculator.8'),
              )}
              {numberField('openings', copyText('features.calculator.Calculator.10'))}
              {input.mode === 'floor' && (
                <>
                  {numberField(
                    'floors',
                    copyText('features.calculator.Calculator.11'),
                    undefined,
                    '1',
                  )}
                  {numberField(
                    'wallFactor',
                    copyText('features.calculator.Calculator.12'),
                    copyText('features.calculator.Calculator.13'),
                  )}
                  <label
                    className="checkbox-field"
                    data-cms-node="features.calculator.Calculator.9"
                    data-cms-instance="root"
                    data-cms-text={'[["copy","features.calculator.Calculator.14"]]'}
                  >
                    <input
                      type="checkbox"
                      checked={input.ceiling}
                      onChange={(event) => update('ceiling', event.target.checked)}
                      data-cms-node="features.calculator.Calculator.8"
                      data-cms-instance="root"
                    />
                    {copyText('features.calculator.Calculator.14')}
                  </label>
                </>
              )}
            </div>
            <p
              className="eyebrow form-section-title"
              data-cms-node="features.calculator.Calculator.11"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.calculator.Calculator.15"]]'}
            >
              {copyText('features.calculator.Calculator.15')}
            </p>
            <p
              className="fine-print"
              data-cms-node="features.calculator.Calculator.12"
              data-cms-instance="root"
              data-cms-text={'[["copy","features.calculator.Calculator.16"]]'}
            >
              {copyText('features.calculator.Calculator.16')}
            </p>
            <div
              className="form-grid"
              data-cms-node="features.calculator.Calculator.15"
              data-cms-instance="root"
            >
              {numberField('coverage', copyText('features.calculator.Calculator.17'))}
              {numberField('coats', copyText('features.calculator.Calculator.18'), undefined, '1')}
              {numberField(
                'primerCoverage',
                copyText('features.calculator.Calculator.19'),
                copyText('features.calculator.Calculator.20'),
              )}
              {numberField('wastePercent', copyText('features.calculator.Calculator.21'))}
              {numberField('packageLiters', copyText('features.calculator.Calculator.22'))}
              <label
                className="checkbox-field"
                data-cms-node="features.calculator.Calculator.14"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.23"]]'}
              >
                <input
                  type="checkbox"
                  checked={input.putty}
                  onChange={(event) => update('putty', event.target.checked)}
                  data-cms-node="features.calculator.Calculator.13"
                  data-cms-instance="root"
                />
                {copyText('features.calculator.Calculator.23')}
              </label>
              {input.putty && (
                <>
                  {numberField(
                    'puttyRate',
                    copyText('features.calculator.Calculator.24'),
                    copyText('features.calculator.Calculator.25'),
                  )}
                  {numberField('bagKg', copyText('features.calculator.Calculator.26'))}
                </>
              )}
            </div>
            {error && (
              <p
                className="error-message"
                role="alert"
                data-cms-node="features.calculator.Calculator.16"
                data-cms-instance="root"
              >
                {error}
              </p>
            )}
            <div
              className="button-group"
              data-cms-node="features.calculator.Calculator.21"
              data-cms-instance="root"
            >
              <button
                className="button"
                type="submit"
                data-cms-node="features.calculator.Calculator.18"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.27"]]'}
              >
                <Icon
                  name="calculator"
                  width={18}
                  data-cms-node="features.calculator.Calculator.17"
                  data-cms-instance="root"
                />
                {copyText('features.calculator.Calculator.27')}
              </button>
              <button
                className="button outline"
                type="button"
                onClick={() => {
                  setInput(settings.calculator)
                  setResult(undefined)
                  setError('')
                }}
                data-cms-node="features.calculator.Calculator.19"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.28"]]'}
              >
                {copyText('features.calculator.Calculator.28')}
              </button>
              <button
                className="text-button"
                type="button"
                onClick={() => {
                  try {
                    const stored = readStored(
                      window.localStorage,
                      storageKey,
                      settings.calculator,
                      isCalculatorInput,
                    )
                    if (stored.warning) {
                      notify(stored.warning)
                      return
                    }
                    if (!window.localStorage.getItem(storageKey)) {
                      notify(copyText('features.calculator.Calculator.30'))
                      return
                    }
                    const estimate = calculatePaint(stored.value)
                    setInput(stored.value)
                    setResult(estimate)
                    setError('')
                    notify(copyText('features.calculator.Calculator.31'))
                  } catch {
                    notify(copyText('features.calculator.Calculator.32'))
                  }
                }}
                data-cms-node="features.calculator.Calculator.20"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.29"]]'}
              >
                {copyText('features.calculator.Calculator.29')}
              </button>
            </div>
          </form>
          <aside data-cms-node="features.calculator.Calculator.51" data-cms-instance="root">
            <div
              className="estimate-panel"
              ref={resultRef}
              tabIndex={-1}
              aria-label={copyText('features.calculator.Calculator.49')}
              data-cms-node="features.calculator.Calculator.47"
              data-cms-instance="root"
              data-cms-aria-label={'["copy","features.calculator.Calculator.49"]'}
            >
              <p
                className="eyebrow"
                data-cms-node="features.calculator.Calculator.23"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.33"]]'}
              >
                {copyText('features.calculator.Calculator.33')}
              </p>
              <h2
                data-cms-node="features.calculator.Calculator.24"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.34"]]'}
              >
                {copyText('features.calculator.Calculator.34')}
              </h2>
              {result ? (
                <>
                  <div
                    className="estimate-summary"
                    data-cms-node="features.calculator.Calculator.32"
                    data-cms-instance="root"
                  >
                    <span
                      data-cms-node="features.calculator.Calculator.29"
                      data-cms-instance="root"
                      data-cms-text={'[["copy","features.calculator.Calculator.36"]]'}
                    >
                      {copyText('features.calculator.Calculator.36')}
                      <strong
                        data-cms-node="features.calculator.Calculator.28"
                        data-cms-instance="root"
                        data-cms-text={'[["copy","features.calculator.Calculator.37"]]'}
                      >
                        {numberFormat.format(result.wallArea)}
                        {copyText('features.calculator.Calculator.37')}
                      </strong>
                    </span>
                    <span
                      data-cms-node="features.calculator.Calculator.31"
                      data-cms-instance="root"
                      data-cms-text={'[["copy","features.calculator.Calculator.38"]]'}
                    >
                      {copyText('features.calculator.Calculator.38')}
                      <strong
                        data-cms-node="features.calculator.Calculator.30"
                        data-cms-instance="root"
                        data-cms-text={'[["copy","features.calculator.Calculator.39"]]'}
                      >
                        {numberFormat.format(result.ceilingArea)}
                        {copyText('features.calculator.Calculator.39')}
                      </strong>
                    </span>
                  </div>
                  <div
                    className="estimate-rows"
                    data-cms-node="features.calculator.Calculator.39"
                    data-cms-instance="root"
                  >
                    {result.materials.map((material) => (
                      <div
                        key={material.label}
                        data-cms-node="features.calculator.Calculator.38"
                        data-cms-instance={editorInstance(material)}
                      >
                        <div
                          data-cms-node="features.calculator.Calculator.35"
                          data-cms-instance={editorInstance(material)}
                        >
                          <strong
                            data-cms-node="features.calculator.Calculator.33"
                            data-cms-instance={editorInstance(material)}
                          >
                            {material.label}
                          </strong>
                          <small
                            data-cms-node="features.calculator.Calculator.34"
                            data-cms-instance={editorInstance(material)}
                          >
                            {material.packages} {material.packageName} ×{' '}
                            {numberFormat.format(material.packageSize)} {material.unit}
                          </small>
                        </div>
                        <span
                          data-cms-node="features.calculator.Calculator.37"
                          data-cms-instance={editorInstance(material)}
                        >
                          {numberFormat.format(material.quantity)}{' '}
                          <small
                            data-cms-node="features.calculator.Calculator.36"
                            data-cms-instance={editorInstance(material)}
                          >
                            {material.unit}
                          </small>
                        </span>
                      </div>
                    ))}
                  </div>
                  <p
                    className="fine-print"
                    data-cms-node="features.calculator.Calculator.40"
                    data-cms-instance="root"
                    data-cms-text={
                      '[["copy","features.calculator.Calculator.40"],["copy","features.calculator.Calculator.41"]]'
                    }
                  >
                    {copyText('features.calculator.Calculator.40')}
                    {input.wastePercent}
                    {copyText('features.calculator.Calculator.41')}
                  </p>
                  <div
                    className="button-group"
                    data-cms-node="features.calculator.Calculator.45"
                    data-cms-instance="root"
                  >
                    <button
                      className="button"
                      type="button"
                      onClick={() => {
                        try {
                          const warning = writeStored(window.localStorage, storageKey, input)
                          notify(warning || copyText('features.calculator.Calculator.43'))
                        } catch {
                          notify(copyText('features.calculator.Calculator.44'))
                        }
                      }}
                      data-cms-node="features.calculator.Calculator.41"
                      data-cms-instance="root"
                      data-cms-text={'[["copy","features.calculator.Calculator.42"]]'}
                    >
                      {copyText('features.calculator.Calculator.42')}
                    </button>
                    <button
                      className="button outline"
                      type="button"
                      onClick={() =>
                        downloadFile(
                          'minolux-du-toan-son.json',
                          JSON.stringify(
                            {
                              input,
                              result,
                              note: copyText('features.calculator.Calculator.46'),
                            },
                            null,
                            2,
                          ),
                        )
                      }
                      data-cms-node="features.calculator.Calculator.43"
                      data-cms-instance="root"
                      data-cms-text={'[["copy","features.calculator.Calculator.45"]]'}
                    >
                      <Icon
                        name="download"
                        width={16}
                        data-cms-node="features.calculator.Calculator.42"
                        data-cms-instance="root"
                      />
                      {copyText('features.calculator.Calculator.45')}
                    </button>
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => window.print()}
                      data-cms-node="features.calculator.Calculator.44"
                      data-cms-instance="root"
                      data-cms-text={'[["copy","features.calculator.Calculator.47"]]'}
                    >
                      {copyText('features.calculator.Calculator.47')}
                    </button>
                  </div>
                </>
              ) : (
                <div
                  className="estimate-empty"
                  data-cms-node="features.calculator.Calculator.27"
                  data-cms-instance="root"
                >
                  <Icon
                    name="calculator"
                    width={42}
                    height={42}
                    data-cms-node="features.calculator.Calculator.25"
                    data-cms-instance="root"
                  />
                  <p
                    data-cms-node="features.calculator.Calculator.26"
                    data-cms-instance="root"
                    data-cms-text={'[["copy","features.calculator.Calculator.35"]]'}
                  >
                    {copyText('features.calculator.Calculator.35')}
                  </p>
                </div>
              )}
              <div
                className="notice-box"
                data-cms-node="features.calculator.Calculator.46"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.48"]]'}
              >
                {copyText('features.calculator.Calculator.48')}
              </div>
            </div>
            <div
              className="calculator-related"
              data-cms-node="features.calculator.Calculator.50"
              data-cms-instance="root"
            >
              <Picture
                name={copyText('features.calculator.Calculator.50')}
                alt={copyText('features.calculator.Calculator.51')}
                data-cms-node="features.calculator.Calculator.48"
                data-cms-instance="root"
                data-cms-image={'["copy","features.calculator.Calculator.50"]'}
                data-cms-alt={'["copy","features.calculator.Calculator.51"]'}
              />
              <h3
                data-cms-node="features.calculator.Calculator.49"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.52"]]'}
              >
                {copyText('features.calculator.Calculator.52')}
              </h3>
              <ActionLink
                to={copyText('features.calculator.Calculator.extra1')}
                variant="outline"
                data-cms-node="features.calculator.Calculator.54"
                data-cms-instance="root"
                data-cms-text={'[["copy","features.calculator.Calculator.53"]]'}
                data-cms-link={'["copy","features.calculator.Calculator.extra1"]'}
              >
                {copyText('features.calculator.Calculator.53')}
              </ActionLink>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
