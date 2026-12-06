import {
  EnvironmentOutlined,
  EyeInvisibleOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons'
import { Button, Modal, Segmented, Steps } from 'antd'
import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { useSettings } from '../context/SettingsContext'
import type { Locale } from '../lib/types'

const ONBOARDING_KEY = 'muzdyq-onboarded'
const OPEN_EVENT = 'muzdyq:open-onboarding'

const LANGUAGES: Array<{ value: Locale; label: string }> = [
  { value: 'kk', label: 'Қазақша' },
  { value: 'ru', label: 'Русский' },
  { value: 'en', label: 'English' },
]

function alreadySeen(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_KEY) === '1'
  } catch {
    return true
  }
}

function markSeen(): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, '1')
  } catch {
    // Without storage the intro may show again next visit; that is harmless.
  }
}

/** Re-open the intro from anywhere (footer, Ethics page). */
// eslint-disable-next-line react-refresh/only-export-components
export function openOnboarding(): void {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT))
}

interface Slide {
  icon: ReactNode
  title: string
  points: string[]
}

/**
 * First-visit introduction: what Muzdyq is, the safety rules and the privacy
 * promise. "Skip" is as visible as "Next", nothing is pre-ticked and the intro
 * can be re-opened later, so it informs without nudging.
 */
export function Onboarding() {
  const { t } = useTranslation()
  const { locale, setLocale } = useSettings()
  const [open, setOpen] = useState(() => !alreadySeen())
  const [step, setStep] = useState(0)

  useEffect(() => {
    const show = () => {
      setStep(0)
      setOpen(true)
    }
    window.addEventListener(OPEN_EVENT, show)
    return () => window.removeEventListener(OPEN_EVENT, show)
  }, [])

  const slides: Slide[] = [
    {
      icon: <EnvironmentOutlined />,
      title: t('onboarding.whatTitle'),
      points: [t('onboarding.what1'), t('onboarding.what2'), t('onboarding.what3')],
    },
    {
      icon: <SafetyCertificateOutlined />,
      title: t('onboarding.safetyTitle'),
      points: [t('onboarding.safety1'), t('onboarding.safety2'), t('onboarding.safety3')],
    },
    {
      icon: <EyeInvisibleOutlined />,
      title: t('onboarding.privacyTitle'),
      points: [t('onboarding.privacy1'), t('onboarding.privacy2'), t('onboarding.privacy3')],
    },
  ]
  const last = step === slides.length - 1
  const slide = slides[Math.min(step, slides.length - 1)] ?? slides[0]!

  const close = () => {
    markSeen()
    setOpen(false)
  }

  return (
    <Modal
      open={open}
      onCancel={close}
      title={t('onboarding.dialogTitle')}
      width={560}
      destroyOnHidden
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button onClick={close} data-testid="onboarding-skip">
            {t('onboarding.skip')}
          </Button>
          <div className="flex gap-2">
            {step > 0 ? (
              <Button onClick={() => setStep((current) => current - 1)}>{t('onboarding.back')}</Button>
            ) : null}
            <Button
              type="primary"
              onClick={() => (last ? close() : setStep((current) => current + 1))}
              data-testid="onboarding-next"
            >
              {last ? t('onboarding.start') : t('onboarding.next')}
            </Button>
          </div>
        </div>
      }
    >
      {step === 0 ? (
        <div className="mb-4">
          <p className="m-0 mb-2 text-sm font-semibold">{t('onboarding.language')}</p>
          <Segmented<Locale>
            value={locale}
            onChange={(value) => setLocale(value)}
            options={LANGUAGES}
            aria-label={t('onboarding.language')}
          />
        </div>
      ) : null}
      <Steps
        size="small"
        current={step}
        items={slides.map((item) => ({ title: item.title }))}
        className="!mb-4"
      />
      <section aria-live="polite" aria-labelledby="onboarding-slide-title">
        <h2
          id="onboarding-slide-title"
          className="m-0 mb-3 flex items-center gap-2 text-lg font-bold text-[var(--mz-ink)]"
        >
          <span aria-hidden="true" className="text-[var(--mz-primary)]">
            {slide.icon}
          </span>
          {slide.title}
        </h2>
        <ul className="m-0 list-disc space-y-2 pl-5 text-sm">
          {slide.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>
      <p className="m-0 mt-4 text-xs text-[var(--mz-muted)]">
        {t('onboarding.progress', { current: step + 1, total: slides.length })} ·{' '}
        {t('onboarding.reopen')}
      </p>
    </Modal>
  )
}
