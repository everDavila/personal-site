import { getSiteSettings } from '@/sanity/queries/siteSettings'
import type { Metadata } from 'next'
import { pageMetadata, ogImageUrl } from '@/lib/seo'
import { notFound }                   from 'next/navigation'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import { Link }                        from '@/i18n/navigation'
import { getPlaygroundItemBySlug }     from '@/sanity/queries/playground'
import { localized }                   from '@/lib/i18n'
import { LabTimeline }                 from '@/components/lab/LabTimeline'
import { LabRichText }                 from '@/components/lab/LabRichText'
import type { Locale }                 from '@/lib/i18n'
import type { PortableTextBlock }      from '@portabletext/types'

export const dynamic = 'force-dynamic'

type SearchParams = { [key: string]: string | string[] | undefined }
type Props = { params: Promise<{ slug: string; locale: string }>; searchParams?: Promise<SearchParams> }

// Parámetros para enlaces compartidos (redes): ?orden=antiguo|reciente y ?ver=bitacora
const ORDER_ASC  = new Set(['asc', 'antiguo', 'antiguos', 'oldest', 'old', 'inicio'])
const ORDER_DESC = new Set(['desc', 'reciente', 'recientes', 'newest', 'new', 'ultimo'])
const LOG_VIEWS  = new Set(['bitacora', 'logbook', 'log', 'diario'])

function first(v: string | string[] | undefined): string | undefined {
  return (Array.isArray(v) ? v[0] : v)?.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function readShareParams(sp: SearchParams) {
  const o = first(sp.orden ?? sp.order)
  const order = o && ORDER_ASC.has(o) ? 'asc' as const : o && ORDER_DESC.has(o) ? 'desc' as const : null
  const v = first(sp.ver ?? sp.view)
  const goToLog = (!!v && LOG_VIEWS.has(v)) || [...LOG_VIEWS].some(k => k in sp)
  return { order, goToLog }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params
  const loc  = locale as Locale
  const [item, settings] = await Promise.all([getPlaygroundItemBySlug(slug, loc), getSiteSettings()])
  if (!item) return {}

  const title = localized(item.title, loc, 'es').value
  const desc  = item.description ? localized(item.description, loc, 'es').value : ''
  return pageMetadata({
    locale:      loc,
    // Solo hay slug en en/es; el resto de idiomas usa el de es
    href:        l => ({ pathname: '/playground/[slug]', params: { slug: l === 'en' ? item.slugs.en : item.slugs.es } }),
    title:       `${title} — Ever Davila`,
    description: desc || undefined,
    image:       ogImageUrl(item.image?.asset?.url) ?? ogImageUrl(settings?.ogImage?.asset?.url),
  })
}

const STATUS_COLOR: Record<string, string> = {
  en_proceso: 'var(--color-accent)',
  completado: 'var(--color-accent)',
  archivado:  'var(--color-muted)',
  fallido:    'var(--color-muted)',
}

export default async function LabDetailPage({ params, searchParams }: Props) {
  const { slug, locale } = await params
  setRequestLocale(locale)
  const share = readShareParams((await searchParams) ?? {})

  const [item, t, tp] = await Promise.all([
    getPlaygroundItemBySlug(slug, locale as Locale),
    getTranslations('lab'),
    getTranslations('playground'),
  ])
  if (!item) notFound()

  const loc   = locale as Locale
  const title = localized(item.title, loc, 'es')
  const desc  = item.description ? localized(item.description, loc, 'es') : null
  const idea  = (item.idea?.[loc] ?? item.idea?.es ?? item.idea?.en ?? null) as PortableTextBlock[] | null
  const why   = (item.why?.[loc]  ?? item.why?.es  ?? item.why?.en  ?? null) as PortableTextBlock[] | null
  const hasLog = !!item.logEntries?.length
  // Ancla de la bitácora en el idioma de la página (se comparte en enlaces)
  const logAnchor = ({ en: 'logbook', pt: 'diario' } as Partial<Record<Locale, string>>)[loc] ?? 'bitacora'

  return (
    <div style={{ maxWidth: 'var(--max-width, 82rem)', margin: '0 auto', padding: '0 var(--space-side, 2rem)' }}>

      {/* Back */}
      <Link
        href={{ pathname: '/playground' }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.35rem',
          fontSize: 'var(--text-small)',
          color: 'var(--color-muted)',
          textDecoration: 'none',
          padding: '2rem 0 0',
          transition: 'opacity var(--transition)',
        }}
        className="link-muted"
      >
        {t('back')}
      </Link>

      {/* ── Header ── */}
      <header style={{ paddingBlock: 'clamp(2rem, 5vw, 3.5rem)', borderBottom: 'var(--border-width) solid var(--color-border)' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'ui-monospace,monospace', fontSize: '0.625rem', letterSpacing: '0.1em', color: 'var(--color-muted)', textTransform: 'uppercase' }}>
            {item.category}
          </span>
          <span style={{ color: 'var(--color-border)' }}>·</span>
          <span style={{ fontFamily: 'ui-monospace,monospace', fontSize: '0.625rem', letterSpacing: '0.1em', color: STATUS_COLOR[item.status] ?? 'var(--color-muted)', textTransform: 'uppercase' }}>
            {tp(`status.${item.status}` as Parameters<typeof tp>[0]) ?? item.status}
          </span>
          <span style={{ color: 'var(--color-border)' }}>·</span>
          <span style={{ fontFamily: 'ui-monospace,monospace', fontSize: '0.625rem', letterSpacing: '0.1em', color: 'var(--color-muted)' }}>
            {item.year}
          </span>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2rem, 5vw, 3.25rem)',
          fontWeight: 400,
          letterSpacing: '-0.03em',
          color: 'var(--color-text)',
          margin: '0 0 0.5rem',
          lineHeight: 1.15,
        }}>
          {title.value || '—'}
        </h1>

        {desc?.value && (
          <p style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1rem, 2vw, 1.25rem)',
            color: 'var(--color-muted)',
            margin: '0 0 1.5rem',
            letterSpacing: '-0.01em',
          }}>
            {desc.value}
          </p>
        )}

        {(item.repoUrl || item.demoUrl || hasLog) && (
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            {hasLog && (
              <a href={`#${logAnchor}`} className="link-accent"
                style={{ fontSize: 'var(--text-small)', fontWeight: 500 }}>
                {t('section_log')} · {t('entries', { count: item.logEntries!.length })} ↓
              </a>
            )}
            {item.repoUrl && (
              <a href={item.repoUrl} target="_blank" rel="noopener noreferrer" className="link-accent"
                style={{ fontSize: 'var(--text-small)', fontWeight: 500 }}>
                GitHub ↗
              </a>
            )}
            {item.demoUrl && (
              <a href={item.demoUrl} target="_blank" rel="noopener noreferrer" className="link-accent"
                style={{ fontSize: 'var(--text-small)', fontWeight: 500 }}>
                Ver demo ↗
              </a>
            )}
          </div>
        )}
      </header>

      {/* ── 01 La Idea ── */}
      {idea && idea.length > 0 && (
        <section className="lab-section">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.25rem', marginBottom: '1.75rem' }}>
            <span className="lab-section-num">01</span>
            <h2 className="lab-section-title">{t('section_idea')}</h2>
          </div>
          <LabRichText value={idea} />
        </section>
      )}

      {/* ── 02 El Porqué ── */}
      {why && why.length > 0 && (
        <section className="lab-section">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.25rem', marginBottom: '1.75rem' }}>
            <span className="lab-section-num">02</span>
            <h2 className="lab-section-title">{t('section_why')}</h2>
          </div>
          <LabRichText value={why} />
        </section>
      )}

      {/* ── 03 Bitácora ── */}
      {hasLog && (
        <section id={logAnchor} className="lab-section" style={{ scrollMarginTop: '5rem' }}>
          <LabTimeline
            entries={item.logEntries!}
            locale={loc}
            defaultOrder={share.order ?? (item.status === 'en_proceso' ? 'desc' : 'asc')}
            scrollOnMount={share.goToLog}
          />
        </section>
      )}

      {/* ── 04 Estado actual ── */}
      <section className="lab-section" style={{ borderBottom: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '1.25rem', marginBottom: '1.25rem' }}>
          <span className="lab-section-num">04</span>
          <h2 className="lab-section-title">{t('section_status')}</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <span style={{
            fontFamily: 'ui-monospace,monospace',
            fontSize: '0.6875rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            padding: '0.3rem 0.85rem',
            borderRadius: '2px',
            border: 'var(--border-width) solid var(--color-border)',
            color: STATUS_COLOR[item.status] ?? 'var(--color-muted)',
          }}>
            {tp(`status.${item.status}` as Parameters<typeof tp>[0]) ?? item.status}
          </span>
          {(item.repoUrl || item.demoUrl) && (
            <div style={{ display: 'flex', gap: '1.25rem' }}>
              {item.repoUrl && (
                <a href={item.repoUrl} target="_blank" rel="noopener noreferrer" className="link-accent"
                  style={{ fontSize: 'var(--text-small)', fontWeight: 500 }}>
                  GitHub ↗
                </a>
              )}
              {item.demoUrl && (
                <a href={item.demoUrl} target="_blank" rel="noopener noreferrer" className="link-accent"
                  style={{ fontSize: 'var(--text-small)', fontWeight: 500 }}>
                  Ver demo ↗
                </a>
              )}
            </div>
          )}
        </div>
      </section>

    </div>
  )
}
