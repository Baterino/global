import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { assetUrl } from '../lib/assetUrl'
import { viteApiBaseUrl } from '../lib/viteApiBaseUrl'

interface PublicVCard {
  slug: string
  firstName: string
  lastName: string
  organization: string
  title: string
  locations: string
  photoPath: string
  phone: string
  email: string
  whatsapp: string
  wechat: string
  telegram: string
  linkedin: string
  website: string
}

type LoadState = 'loading' | 'ok' | 'unauthorized' | 'error'

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

function IconWhatsApp() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.5 3.5A11 11 0 0 0 3.2 17.6L2 22l4.5-1.2A11 11 0 1 0 20.5 3.5zm-8.6 17a9.1 9.1 0 0 1-4.6-1.3l-.3-.2-2.7.7.7-2.6-.2-.3a9.1 9.1 0 1 1 7.1 3.7zm5-6.8c-.3-.1-1.6-.8-1.9-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.4 7.4 0 0 1-2.2-1.4 8.2 8.2 0 0 1-1.5-1.9c-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5s0-.4 0-.5-.6-1.5-.8-2-.2-.5-.5-.5h-.4c-.2 0-.5.1-.7.3a2.4 2.4 0 0 0-.8 1.8 4.2 4.2 0 0 0 .9 2.2 9.6 9.6 0 0 0 3.7 3.5 12 12 0 0 0 1.3.5 3.1 3.1 0 0 0 1.4.1 2.3 2.3 0 0 0 1.5-1.1 1.9 1.9 0 0 0 .1-1.1c-.1-.1-.3-.2-.5-.3z" />
    </svg>
  )
}

function IconWeChat() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8.7 3.5C4.7 3.5 1.5 6.1 1.5 9.4c0 1.9 1.1 3.6 2.8 4.7l-.7 2.1 2.4-1.2c.8.2 1.6.4 2.4.4.2 0 .5 0 .7-.1A5.8 5.8 0 0 1 8.5 14c0-3.5 3.4-6.3 7.4-6.3.2 0 .4 0 .6.1C15.5 5.1 12.4 3.5 8.7 3.5zm-2.3 4a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zm4.6 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8zM15.9 8.8c-3.4 0-6.2 2.2-6.2 5s2.8 5 6.2 5c.6 0 1.2-.1 1.8-.2l1.9.9-.5-1.7c1.3-.9 2.1-2.2 2.1-3.9 0-2.8-2.8-5.1-5.3-5.1zm-1.8 3.6a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4zm3.5 0a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4z" />
    </svg>
  )
}

function IconTelegram() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.5 3.2 2.8 10.4c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.7.4.9 1 .9.6 0 .9-.3 1.2-.6l2.5-2.4 5.2 3.8c1 .5 1.6.3 1.9-.9L23 4.4c.3-1.3-.5-1.9-1.5-1.2zm-3.1 3.7-8.7 7.9-.3 3.5-1.6-5.3 10.6-6.1z" />
    </svg>
  )
}

function IconPhone() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.5-1.1a2 2 0 0 1 2.1-.4c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 1.9z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconEmail() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="m22 6-10 7L2 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function IconLinkedIn() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.5h4V23h-4V8.5zM8.5 8.5h3.8v2h.1c.5-1 1.8-2.1 3.7-2.1 4 0 4.7 2.6 4.7 6V23h-4v-6.6c0-1.6 0-3.6-2.2-3.6s-2.5 1.7-2.5 3.5V23h-4V8.5z" />
    </svg>
  )
}

function IconUserPlus() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M19 8v6M22 11h-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

const ACTION_CLASS =
  'vcard-action group flex w-full items-center justify-center gap-2.5 rounded-xl border-2 border-[#cfcfcf] bg-white px-3 py-4 text-[14px] tracking-[0.08em] uppercase text-black shadow-sm transition duration-300 hover:border-black hover:shadow-[0_10px_30px_rgba(0,0,0,0.1)] active:scale-[0.98]'

export function VCard() {
  const { locale = 'en', slug = '' } = useParams<{ locale: string; slug: string }>()
  const [searchParams] = useSearchParams()
  const accessKey = searchParams.get('k') ?? ''
  const [state, setState] = useState<LoadState>('loading')
  const [card, setCard] = useState<PublicVCard | null>(null)
  const [copied, setCopied] = useState('')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    if (!slug || !accessKey) {
      setState('unauthorized')
      return
    }

    let cancelled = false
    setState('loading')

    const apiBase = viteApiBaseUrl()
    fetch(`${apiBase}/api/card/${encodeURIComponent(slug)}?k=${encodeURIComponent(accessKey)}`)
      .then(async (res) => {
        if (res.status === 401) {
          if (!cancelled) setState('unauthorized')
          return
        }
        if (!res.ok) throw new Error('Failed to load card')
        const data = (await res.json()) as PublicVCard
        if (!cancelled) {
          setCard(data)
          setState('ok')
        }
      })
      .catch(() => {
        if (!cancelled) setState('error')
      })

    return () => {
      cancelled = true
    }
  }, [slug, accessKey])

  const actions = useMemo(() => {
    if (!card) return []
    const list: Array<{
      id: string
      label: string
      href?: string
      onClick?: () => void
      icon: ReactNode
    }> = []

    if (card.whatsapp) {
      list.push({
        id: 'whatsapp',
        label: 'WhatsApp',
        href: `https://wa.me/${digitsOnly(card.whatsapp)}`,
        icon: <IconWhatsApp />,
      })
    }
    if (card.wechat) {
      list.push({
        id: 'wechat',
        label: 'WeChat',
        onClick: async () => {
          try {
            await navigator.clipboard.writeText(card.wechat)
            setCopied(`WeChat ID copied: ${card.wechat}`)
          } catch {
            setCopied(`WeChat ID: ${card.wechat}`)
          }
          window.setTimeout(() => setCopied(''), 2200)
        },
        icon: <IconWeChat />,
      })
    }
    if (card.telegram) {
      const handle = card.telegram.replace(/^@/, '')
      list.push({
        id: 'telegram',
        label: 'Telegram',
        href: `https://t.me/${handle}`,
        icon: <IconTelegram />,
      })
    }
    if (card.phone) {
      list.push({
        id: 'call',
        label: 'Call',
        href: `tel:${card.phone}`,
        icon: <IconPhone />,
      })
    }
    if (card.email) {
      list.push({
        id: 'email',
        label: 'Email',
        href: `mailto:${card.email}`,
        icon: <IconEmail />,
      })
    }
    if (card.linkedin) {
      list.push({
        id: 'linkedin',
        label: 'LinkedIn',
        href: card.linkedin,
        icon: <IconLinkedIn />,
      })
    }
    return list
  }, [card])

  if (state === 'unauthorized') {
    return <Navigate to={`/${locale}/unauthorized`} replace />
  }

  if (state === 'loading') {
    return (
      <div className="vcard-page flex min-h-screen items-center justify-center">
        <Helmet>
          <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
        </Helmet>
        <p className="gotham_medium text-sm tracking-[0.08em] text-[#666]">Loading…</p>
      </div>
    )
  }

  if (state === 'error' || !card) {
    return (
      <div className="vcard-page flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <Helmet>
          <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
        </Helmet>
        <p className="gotham_medium text-sm tracking-[0.08em] text-[#666]">Unable to load this card.</p>
        <Link to={`/${locale}`} className="gotham_medium text-sm tracking-[0.08em] text-black underline">
          Back to home
        </Link>
      </div>
    )
  }

  const vcfUrl = `${viteApiBaseUrl()}/api/card/${encodeURIComponent(slug)}/vcf?k=${encodeURIComponent(accessKey)}`

  return (
    <div className="vcard-page relative min-h-screen overflow-hidden">
      <Helmet>
        <title>
          {card.firstName} {card.lastName}
        </title>
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
        <meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet" />
      </Helmet>

      <div className="vcard-glow" aria-hidden="true" />
      <div className="vcard-grain" aria-hidden="true" />

      <div
        className={`relative z-10 mx-auto flex min-h-screen w-full max-w-[420px] flex-col items-center px-6 pb-10 pt-16 transition-all duration-700 ease-out sm:pt-20 ${
          ready ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <header className="w-full text-center">
          <div className="mx-auto mb-8 h-36 w-36 overflow-hidden rounded-2xl border border-white/70 shadow-[0_18px_40px_rgba(0,0,0,0.14)] sm:h-40 sm:w-40">
            <img
              src={card.photoPath}
              alt={`${card.firstName} ${card.lastName}`}
              className="h-full w-full object-cover object-center"
              onError={(e) => {
                e.currentTarget.src =
                  'data:image/svg+xml,' +
                  encodeURIComponent(
                    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect fill="#e5e5e5" width="100%" height="100%"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#737373" font-family="sans-serif" font-size="28">${card.firstName[0] ?? ''}${card.lastName[0] ?? ''}</text></svg>`,
                  )
              }}
            />
          </div>

          <p className="gotham_light text-[34px] uppercase leading-none tracking-[0.28em] text-black sm:text-[40px]">
            {card.firstName}
          </p>
          <h1 className="gotham_bold mt-2 text-[42px] uppercase leading-none tracking-[0.02em] text-black sm:text-[48px]">
            {card.lastName}
          </h1>

          <p className="gotham_medium mt-5 text-[15px] uppercase tracking-[0.18em] text-[#555] sm:text-[16px]">
            {card.title}
          </p>
        </header>

        <div className="mt-10 w-full">
          <div className="flex flex-col gap-3">
            {actions.map((action) => {
              if (action.href) {
                return (
                  <a
                    key={action.id}
                    href={action.href}
                    target={action.href.startsWith('http') ? '_blank' : undefined}
                    rel={action.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className={ACTION_CLASS}
                    aria-label={action.label}
                  >
                    <span className="text-black">{action.icon}</span>
                    <span className="gotham_medium">{action.label}</span>
                  </a>
                )
              }
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={action.onClick}
                  className={ACTION_CLASS}
                  aria-label={action.label}
                >
                  <span className="text-black">{action.icon}</span>
                  <span className="gotham_medium">{action.label}</span>
                </button>
              )
            })}
          </div>

          <a
            href={vcfUrl}
            download
            className="vcard-primary group mt-5 flex w-full items-center justify-center gap-3 rounded-2xl bg-[#111] px-5 py-4 text-white shadow-[0_18px_40px_rgba(0,0,0,0.18)] transition duration-300 hover:bg-black hover:shadow-[0_22px_48px_rgba(0,0,0,0.24)] active:scale-[0.985]"
          >
            <IconUserPlus />
            <span className="gotham_medium text-[13px] tracking-[0.16em]">SAVE CONTACT</span>
          </a>

          {copied ? (
            <p className="mt-3 text-center text-xs tracking-[0.08em] text-[#666]">{copied}</p>
          ) : null}

          <div className="my-8 h-px w-full bg-[#e4e4e4]" aria-hidden="true" />

          <div className="flex w-full flex-col items-center gap-3">
            <p className="gotham_medium text-center text-[11px] uppercase tracking-[0.18em] text-[#666]">
              Learn more about
            </p>
            <a href={`/${locale}`} className="block transition-opacity hover:opacity-70">
              <img
                src={assetUrl('/images/Baterino-Logo-black.png')}
                alt="Baterino"
                className="h-8 w-auto object-contain sm:h-9"
              />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
