import {
  CloudUploadOutlined,
  DeleteOutlined,
  DisconnectOutlined,
  PictureOutlined,
  ReloadOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import {
  Alert,
  App as AntApp,
  Button,
  Card,
  Empty,
  List,
  Popconfirm,
  Progress,
  Space,
  Spin,
  Tag,
  Typography,
} from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { useSettings } from '../context/SettingsContext'
import { ApiError, deleteOwnPhoto, describeApiError } from '../lib/api'
import { formatBytes, formatDateLong } from '../lib/format'
import { useOnlineStatus } from '../lib/network'
import { removeQueueItem } from '../lib/queue'
import { forgetSent, listSent, SENT_EVENT, type SentPhoto } from '../lib/sent'
import { syncQueue } from '../lib/sync'
import type { QueueItem } from '../lib/types'
import { useQueue } from '../lib/useQueue'

const { Paragraph, Title } = Typography

function useSentPhotos(): SentPhoto[] {
  const [items, setItems] = useState<SentPhoto[]>(() => listSent())
  useEffect(() => {
    const refresh = () => setItems(listSent())
    window.addEventListener(SENT_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(SENT_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  return items
}

function SentPhotos() {
  const { t } = useTranslation()
  const { locale } = useSettings()
  const online = useOnlineStatus()
  const { message } = AntApp.useApp()
  const items = useSentPhotos()
  const [deleting, setDeleting] = useState<string | null>(null)

  const remove = async (item: SentPhoto) => {
    setDeleting(item.photoId)
    try {
      await deleteOwnPhoto(item.photoId, item.deletionKey)
      forgetSent(item.photoId)
      void message.success(t('sent.deleted'))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        // Already removed (for example by a moderator): nothing left to delete.
        forgetSent(item.photoId)
        void message.info(t('sent.alreadyGone'))
      } else {
        void message.error(t('sent.deleteFailed', { reason: describeApiError(error) }))
      }
    } finally {
      setDeleting(null)
    }
  }

  return (
    <section aria-labelledby="sent-title" className="mt-8">
      <Title level={2} id="sent-title" className="!mb-1 !text-xl">
        {t('sent.title')}
      </Title>
      <Paragraph className="!mb-3 !text-sm !text-[var(--mz-muted)]">{t('sent.body')}</Paragraph>
      {items.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('sent.empty')} />
      ) : (
        <List
          dataSource={items}
          renderItem={(item) => (
            <List.Item>
              <div className="flex w-full flex-wrap items-center gap-3">
                <img
                  src={item.thumbUrl}
                  alt={t('sent.thumbAlt', { point: item.pointName })}
                  className="h-16 w-20 rounded-lg object-cover"
                  width={80}
                  height={64}
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{item.pointName}</div>
                  <div className="text-xs text-[var(--mz-muted)]">
                    {t('sent.meta', { date: formatDateLong(item.uploadedAt, locale) })}
                  </div>
                  <a href={item.url} target="_blank" rel="noreferrer" className="text-xs">
                    {t('sent.open')}
                  </a>
                </div>
                <Popconfirm
                  title={t('sent.deleteConfirmTitle')}
                  description={t('sent.deleteConfirmBody')}
                  okText={t('sent.delete')}
                  okButtonProps={{ danger: true }}
                  cancelText={t('common.cancel')}
                  onConfirm={() => void remove(item)}
                >
                  <Button
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                    loading={deleting === item.photoId}
                    disabled={!online}
                  >
                    {t('sent.delete')}
                  </Button>
                </Popconfirm>
              </div>
            </List.Item>
          )}
        />
      )}
      <Alert className="!mt-3" type="info" showIcon title={t('sent.lostKeyTitle')} description={t('sent.lostKeyBody')} />
    </section>
  )
}

function QueueThumbnail({ item }: { item: QueueItem }) {
  const url = useMemo(() => (item.thumb ? URL.createObjectURL(item.thumb) : null), [item.thumb])
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [url])

  if (!url) {
    return (
      <div className="grid h-16 w-20 place-items-center rounded-lg bg-[var(--mz-surface-2)] text-xl text-[var(--mz-muted)]">
        <PictureOutlined aria-hidden="true" />
      </div>
    )
  }
  return (
    <img
      src={url}
      alt=""
      className="h-16 w-20 rounded-lg object-cover"
      width={80}
      height={64}
    />
  )
}

function StatusTag({ item }: { item: QueueItem }) {
  const { t } = useTranslation()
  if (item.status === 'uploading') {
    return (
      <Tag color="processing" icon={<SyncOutlined spin />}>
        {t('queue.uploading')}
      </Tag>
    )
  }
  if (item.status === 'failed') {
    return <Tag color="error">{t('queue.failed')}</Tag>
  }
  return <Tag color="default">{t('queue.pending')}</Tag>
}

export function QueuePage() {
  const { t } = useTranslation()
  const { locale } = useSettings()
  const online = useOnlineStatus()
  const queue = useQueue()
  const [syncing, setSyncing] = useState(false)

  const runSync = async (force = false, ids?: string[]) => {
    setSyncing(true)
    try {
      await syncQueue({ force, ids })
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Title level={1} className="!mb-1 !text-2xl sm:!text-3xl">
            {t('queue.title')}
          </Title>
          <Paragraph className="!mb-0 !text-sm !text-[var(--mz-muted)]">
            {t('queue.savedCount', { count: queue.items.length })} · {t('queue.storageNote')}
          </Paragraph>
        </div>
        <Space wrap>
          <Button
            type="primary"
            icon={<CloudUploadOutlined />}
            loading={syncing}
            disabled={!online || !queue.items.length}
            onClick={() => void runSync(true)}
          >
            {t('queue.syncNow')}
          </Button>
          <Link to="/">
            <Button>{t('capture.backToMap')}</Button>
          </Link>
        </Space>
      </div>

      {!online ? (
        <Alert
          className="!mb-4"
          type="warning"
          showIcon
          icon={<DisconnectOutlined />}
          title={t('common.offline')}
          description={t('map.offlineOnly')}
        />
      ) : null}

      {queue.failed > 0 ? (
        <Alert
          className="!mb-4"
          type="error"
          showIcon
          title={t('queue.failedCount', { count: queue.failed })}
          description={t('queue.offlineNote')}
        />
      ) : null}

      {queue.loading ? (
        <div className="grid place-items-center py-16">
          <Spin size="large" />
        </div>
      ) : !queue.items.length ? (
        <Card className="!rounded-2xl !border-[var(--mz-line)]">
          <Empty description={t('queue.empty')}>
            <Link to="/">
              <Button type="primary">{t('capture.backToMap')}</Button>
            </Link>
          </Empty>
        </Card>
      ) : (
        <List
          dataSource={queue.items}
          rowKey={(item) => item.id}
          renderItem={(item) => (
            <List.Item className="!items-start">
              <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start">
                <QueueThumbnail item={item} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold">{item.pointName}</span>
                    <StatusTag item={item} />
                  </div>
                  <p className="mt-1 text-xs text-[var(--mz-muted)]">
                    {t('queue.itemMeta', {
                      date: formatDateLong(item.takenAt, locale),
                      kb: Math.round(item.bytes / 1024),
                      attempts: item.attempts,
                    })}
                  </p>
                  {item.lastError ? (
                    <p className="mt-1 text-xs font-semibold text-[var(--mz-danger)]">
                      {t('queue.failedReason', { reason: item.lastError })}
                    </p>
                  ) : null}
                  {item.status === 'uploading' ? (
                    <Progress className="!mt-1 !mb-0" percent={100} status="active" showInfo={false} size="small" />
                  ) : null}
                </div>
                <Space wrap>
                  <Button
                    size="small"
                    icon={<ReloadOutlined />}
                    disabled={!online}
                    onClick={() => void runSync(true, [item.id])}
                  >
                    {t('queue.retry')}
                  </Button>
                  <Popconfirm
                    title={t('queue.removeConfirm')}
                    okText={t('queue.remove')}
                    cancelText={t('common.cancel')}
                    onConfirm={() => void removeQueueItem(item.id)}
                  >
                    <Button size="small" danger icon={<DeleteOutlined />}>
                      {t('queue.remove')}
                    </Button>
                  </Popconfirm>
                </Space>
              </div>
            </List.Item>
          )}
        />
      )}

      <Alert
        className="!mt-4"
        type="info"
        showIcon
        title={t('queue.offlineNote')}
        description={`${t('queue.storageNote')} · ${formatBytes(
          queue.items.reduce((sum, item) => sum + item.bytes, 0),
        )}`}
      />

      <SentPhotos />
    </div>
  )
}
