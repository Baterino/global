import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

export interface VCardProfile {
  slug: string
  firstName: string
  lastName: string
  organization: string
  title: string
  locations: string
  notes: string
  photoPath: string
  phone: string
  email: string
  whatsapp: string
  wechat: string
  telegram: string
  linkedin: string
  website: string
  accessKey: string
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** Private digital cards — access only with QR query param `k`. */
export function getVCardBySlug(slug: string): VCardProfile | null {
  const cards: Record<string, VCardProfile> = {
    'razvan-alexander': {
      slug: 'razvan-alexander',
      firstName: 'Razvan',
      lastName: 'Alexander',
      organization: 'Baterino Global',
      title: 'Managing Partner of Baterino Global',
      locations: 'Jakarta · Singapore · Shenzhen',
      notes:
        process.env.VCARD_RAZVAN_NOTES?.trim() ||
        'Managing Partner of Baterino Global - EPC - WorldWide Battery Energy Storage Systems Architecture',
      photoPath: '/images/card/razvan-alexander.jpg',
      phone: process.env.VCARD_RAZVAN_PHONE?.trim() || '',
      email: process.env.VCARD_RAZVAN_EMAIL?.trim() || '',
      whatsapp: process.env.VCARD_RAZVAN_WHATSAPP?.trim() || '',
      wechat: process.env.VCARD_RAZVAN_WECHAT?.trim() || '',
      telegram: process.env.VCARD_RAZVAN_TELEGRAM?.trim() || '',
      linkedin: process.env.VCARD_RAZVAN_LINKEDIN?.trim() || '',
      website:
        process.env.VCARD_RAZVAN_WEBSITE?.trim() ||
        process.env.SITE_PUBLIC_URL?.replace(/\/$/, '') ||
        'https://baterino.com',
      accessKey: process.env.VCARD_RAZVAN_ACCESS_KEY?.trim() || '',
    },
  }
  return cards[slug] ?? null
}

export function toPublicVCard(card: VCardProfile) {
  return {
    slug: card.slug,
    firstName: card.firstName,
    lastName: card.lastName,
    organization: card.organization,
    title: card.title,
    locations: card.locations,
    photoPath: card.photoPath,
    phone: card.phone,
    email: card.email,
    whatsapp: card.whatsapp,
    wechat: card.wechat,
    telegram: card.telegram,
    linkedin: card.linkedin,
    website: card.website,
  }
}

async function loadPhotoBase64(card: VCardProfile): Promise<{ base64: string; type: 'JPEG' | 'PNG' } | null> {
  const candidates = [
    path.resolve(__dirname, `../../assets/vcards/${card.slug}.jpg`),
    path.resolve(__dirname, `../../assets/vcards/${card.slug}.png`),
    path.resolve(__dirname, `../../../web/public${card.photoPath}`),
    path.resolve(process.cwd(), `assets/vcards/${card.slug}.jpg`),
    path.resolve(process.cwd(), `../web/public${card.photoPath}`),
  ]

  for (const filePath of candidates) {
    try {
      const buf = await readFile(filePath)
      const type = filePath.toLowerCase().endsWith('.png') ? 'PNG' : 'JPEG'
      return { base64: buf.toString('base64'), type }
    } catch {
      /* try next */
    }
  }

  const publicOrigin = process.env.SITE_PUBLIC_URL?.replace(/\/$/, '') || process.env.CONTACT_EMAIL_PUBLIC_ORIGIN?.replace(/\/$/, '')
  if (publicOrigin && card.photoPath) {
    try {
      const res = await fetch(`${publicOrigin}${card.photoPath}`)
      if (res.ok) {
        const contentType = res.headers.get('content-type') || ''
        const buf = Buffer.from(await res.arrayBuffer())
        const type = contentType.includes('png') ? 'PNG' : 'JPEG'
        return { base64: buf.toString('base64'), type }
      }
    } catch {
      /* ignore */
    }
  }

  return null
}

/** Fold long vCard lines to ~75 chars (RFC 2426). */
function foldLine(line: string): string {
  if (line.length <= 75) return line
  const chunks: string[] = []
  let remaining = line
  chunks.push(remaining.slice(0, 75))
  remaining = remaining.slice(75)
  while (remaining.length > 0) {
    chunks.push(` ${remaining.slice(0, 74)}`)
    remaining = remaining.slice(74)
  }
  return chunks.join('\r\n')
}

export async function buildVcf(card: VCardProfile): Promise<string> {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVcf(card.lastName)};${escapeVcf(card.firstName)};;;`,
    `FN:${escapeVcf(`${card.firstName} ${card.lastName}`)}`,
  ]
  if (card.organization) lines.push(`ORG:${escapeVcf(card.organization)}`)
  if (card.title) lines.push(`TITLE:${escapeVcf(card.title)}`)
  if (card.phone) lines.push(`TEL;TYPE=CELL,VOICE:${escapeVcf(card.phone)}`)
  if (card.email) lines.push(`EMAIL;TYPE=INTERNET:${escapeVcf(card.email)}`)
  if (card.website) lines.push(`URL;TYPE=WORK:${escapeVcf(card.website)}`)
  if (card.linkedin) lines.push(`URL;TYPE=LinkedIn:${escapeVcf(card.linkedin)}`)
  if (card.telegram) {
    const tg = card.telegram.replace(/^@/, '')
    lines.push(`X-SOCIALPROFILE;TYPE=telegram:https://t.me/${escapeVcf(tg)}`)
  }
  if (card.wechat) lines.push(`X-SOCIALPROFILE;TYPE=wechat:${escapeVcf(card.wechat)}`)

  if (card.notes) lines.push(`NOTE:${escapeVcf(card.notes)}`)

  const photo = await loadPhotoBase64(card)
  if (photo) {
    // Keep PHOTO value on one logical line; fold for RFC compliance
    lines.push(foldLine(`PHOTO;ENCODING=b;TYPE=${photo.type}:${photo.base64}`))
  }

  lines.push('END:VCARD')
  return lines.join('\r\n')
}

function escapeVcf(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
}
