import { useTranslation } from 'react-i18next'

import { referenceCredit } from '../lib/referenceCredits'

/** "Photo: Author · Licence · Wikimedia Commons" line under a reference photo. */
export function ReferenceCreditLine({ viewpointId }: { viewpointId: string | null | undefined }) {
  const { t } = useTranslation()
  const credit = referenceCredit(viewpointId)
  if (!credit) return null
  return (
    <p className="m-0 mt-1 text-xs text-[var(--mz-muted)]" data-testid="reference-credit">
      {t('credit.photo')}: {credit.author} ·{' '}
      {credit.licenseUrl ? (
        <a href={credit.licenseUrl} target="_blank" rel="noreferrer license">
          {credit.license}
        </a>
      ) : (
        credit.license
      )}{' '}
      ·{' '}
      <a href={credit.sourceUrl} target="_blank" rel="noreferrer">
        {t('credit.source')}
      </a>
    </p>
  )
}
