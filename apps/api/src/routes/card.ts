import { Router, Request, Response } from 'express'
import { buildVcf, getVCardBySlug, toPublicVCard } from '../config/vcards.js'

export const cardRouter: Router = Router()

function timingSafeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false
  let out = 0
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return out === 0
}

function unauthorized(res: Response) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
  return res.status(401).json({ error: 'Unauthorized' })
}

cardRouter.get('/:slug', (req: Request, res: Response) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
  const slug = req.params.slug
  const key = typeof req.query.k === 'string' ? req.query.k : ''
  const card = getVCardBySlug(slug)

  if (!card || !card.accessKey || !timingSafeEqual(key, card.accessKey)) {
    return unauthorized(res)
  }

  return res.json(toPublicVCard(card))
})

cardRouter.get('/:slug/vcf', async (req: Request, res: Response) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
  const slug = req.params.slug
  const key = typeof req.query.k === 'string' ? req.query.k : ''
  const card = getVCardBySlug(slug)

  if (!card || !card.accessKey || !timingSafeEqual(key, card.accessKey)) {
    return unauthorized(res)
  }

  try {
    const body = await buildVcf(card)
    const filename = `${card.firstName}-${card.lastName}.vcf`.replace(/\s+/g, '-')
    res.setHeader('Content-Type', 'text/vcard; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    return res.send(body)
  } catch (err) {
    console.error('[card] Failed to build VCF', err)
    return res.status(500).json({ error: 'Failed to build contact file' })
  }
})
