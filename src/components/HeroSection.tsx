'use client'

import { useEffect, useState } from 'react'
import { getImageProps } from 'next/image'
import localFont from 'next/font/local'
import { createClient } from '@/lib/supabase'
import { RESTAURANT_ID } from '@/lib/restaurant'

const heroDisplay = localFont({ src: '../fonts/anton-400.woff2', weight: '400', display: 'swap' })

interface HeroProps {
  onOrderClick: () => void
}

const parseList = (v: any): string[] => {
  if (Array.isArray(v)) return v.map(String)
  try { const a = JSON.parse(v); return Array.isArray(a) ? a.map(String) : [] } catch { return [] }
}

// Uppercase headline, but keep a plural "s" small: "HSPs", not "HSPS".
const headline = (text: string) =>
  text.split(/(\b[A-Z]{2,}s\b)/).map((part, i) =>
    /^[A-Z]{2,}s$/.test(part) ? <span key={i} style={{ textTransform: 'none' }}>{part}</span> : part
  )

export default function HeroSection({ onOrderClick }: HeroProps) {
  const [settings, setSettings] = useState<any>({})
  const [gallery, setGallery] = useState<any[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const CACHE_KEY = `hero_cache_v4_${RESTAURANT_ID}`
    const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

    try {
      const cached = localStorage.getItem(CACHE_KEY)
      if (cached) {
        const { data, ts } = JSON.parse(cached)
        if (Date.now() - ts < CACHE_TTL) {
          setSettings(data.settings)
          setGallery(data.gallery)
          setLoaded(true)
        }
      }
    } catch {}

    const supabase = createClient()
    Promise.all([
      supabase.from('settings').select('*').eq('restaurant_id', RESTAURANT_ID),
      supabase.from('gallery').select('*').eq('restaurant_id', RESTAURANT_ID).limit(4),
    ]).then(([{ data: settingsData }, { data: galleryData }]) => {
      const map: any = {}
      settingsData?.forEach((r: any) => { map[r.key] = r.value })
      setSettings(map)
      setGallery(galleryData || [])
      setLoaded(true)
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          data: { settings: map, gallery: galleryData || [] },
          ts: Date.now(),
        }))
      } catch {}
    })
  }, [])

  // PREVIEW ONLY - remove before merge
  const s = { ...settings,
    hero_title1: 'Flame-Grilled', hero_title2: 'Kebabs • Burgers', hero_title3: '& Legendary HSPs',
    hero_subtitle: 'Unforgettable flavour, freshly carved off the spit.', hero_badge: '💯 Halal',
    hero_image1: '/hero-preview/desktop.jpg', hero_image2: '/hero-preview/mobile.jpg' }
  const line1 = (s.hero_title1 || '').trim()
  const line2 = (s.hero_title2 || '').trim()
  const line3 = (s.hero_title3 || '').trim()
  const subline = (s.hero_subtitle || s.tagline || '').trim()
  const badge = (s.hero_badge || '').trim()
  const primary = s.primary_color || '#F4C400'
  const chips = parseList(s.category_order).slice(0, 5)

  // Admin "Hero Images": 1 = desktop, 2 = phone.
  const desktopSrc = s.hero_image1 || gallery[0]?.image_url || ''
  const mobileSrc = s.hero_image2 || desktopSrc
  const alt = [line1, line2, line3].filter(Boolean).join(' ') || 'Our food'
  const desktopImg = desktopSrc
    ? getImageProps({ src: desktopSrc, alt, width: 1876, height: 1299, sizes: '73vw' }).props : null
  const mobileImg = mobileSrc
    ? getImageProps({ src: mobileSrc, alt, width: 950, height: 1909, sizes: '100vw' }).props : null

  return (
    <section className="pt-16" style={{ background: '#FBF7EE' }}>
      <style>{`
        .ah { position: relative; height: 736px; overflow: hidden; background: #FBF7EE; color: #1F1A15; }
        .ah-ph { position: absolute; top: 0; right: 0; bottom: 0; width: 73%; }
        .ah-ph img { width: 100%; height: 100%; object-fit: cover; object-position: right center; }
        .ah-ph::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, #FBF7EE 0,
          rgba(251,247,238,.88) 12%, rgba(251,247,238,.45) 22%, rgba(251,247,238,0) 34%); }
        .ah-in { position: relative; height: 100%; max-width: 1280px; margin: 0 auto; padding: 0 32px;
          display: flex; flex-direction: column; justify-content: center; align-items: flex-start; }
        .ah-h1 { margin: 0; line-height: 1.12; text-transform: uppercase; font-weight: 400; }
        .ah-l1, .ah-l2 { display: block; }
        .ah-l1, .ah-l3 { font-size: 54px; }
        .ah-l2 { font-size: 70px; }
        .ah-l3 { position: relative; display: inline-block; z-index: 0; padding: 0 18px; margin-left: -8px; }
        .ah-l3::before { content: ""; position: absolute; inset: 8% 0 2%; z-index: -1; background: var(--ah-c);
          transform: rotate(-1deg); clip-path: polygon(1% 12%,30% 5%,58% 0,99% 3%,97% 45%,100% 90%,60% 96%,12% 100%,0 88%,3% 50%); }
        .ah-sub { margin: 20px 0 0; font-size: 18px; font-weight: 500; max-width: 480px; }
        .ah-badge { display: inline-block; margin-top: 14px; background: #FFFDF6; border: 1px solid #E5DEC9;
          border-radius: 999px; padding: 6px 15px; font-size: 15px; font-weight: 700; }
        .ah-btns { display: flex; gap: 14px; margin-top: 26px; }
        .ah-btn { border-radius: 999px; padding: 16px 32px; font-size: 16px; font-weight: 700; white-space: nowrap;
          box-shadow: 0 4px 14px rgba(0,0,0,.12); transition: filter .15s, transform .15s; }
        .ah-btn:hover { filter: brightness(.95); }
        .ah-btn:active { transform: scale(.98); }
        .ah-btn:focus-visible, .ah-chip:focus-visible { outline: 3px solid #1F1A15; outline-offset: 2px; }
        .ah-chips { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 24px; max-width: 520px; }
        .ah-chip { background: #FDFBF5; border: 1px solid #E5DEC9; border-radius: 999px; padding: 6px 13px; font-size: 13px; }
        .ah-chip:hover { border-color: var(--ah-c); }

        @media (min-width: 768px) and (max-width: 1100px) {
          .ah { height: 600px; }
          .ah-ph { width: 62%; }
          .ah-l1, .ah-l3 { font-size: 38px; }
          .ah-l2 { font-size: 48px; }
          .ah-sub { font-size: 16px; max-width: 340px; }
          .ah-chips { max-width: 340px; }
        }

        @media (max-width: 767px) {
          .ah { height: calc(100svh - 64px); min-height: 580px; max-height: 860px; }
          .ah-ph { width: 100%; }
          .ah-ph img { object-position: center bottom; }
          .ah-ph::after { background:
            linear-gradient(180deg, #FBF7EE 0, rgba(251,247,238,.94) 21%, rgba(251,247,238,.7) 28%, rgba(251,247,238,0) 40%),
            linear-gradient(0deg, rgba(70,43,22,.9) 0, rgba(70,43,22,.6) 8%, rgba(70,43,22,0) 17%); }
          .ah-in { padding: 18px 16px 20px; align-items: center; justify-content: flex-start; text-align: center; }
          .ah-h1 { line-height: 1.1; }
          .ah-l1, .ah-l3 { font-size: clamp(26px, 8.2vw, 36px); }
          .ah-l2 { font-size: clamp(34px, 11vw, 48px); }
          .ah-l3 { padding: 0 14px; margin-left: 0; }
          .ah-sub { margin-top: 10px; font-size: clamp(12.5px, 3.7vw, 16px); font-weight: 600; }
          .ah-badge { margin-top: 8px; padding: 4px 13px; font-size: 14px; }
          .ah-chips { display: none; }
          .ah-btns { width: 100%; gap: 10px; margin-top: auto; }
          .ah-btn { flex: 1; padding: 16px 8px; }
        }
      `}</style>

      <div className="ah" style={{ ['--ah-c' as any]: primary }}>
        {loaded && desktopImg && mobileImg && (
          <picture className="ah-ph">
            <source media="(max-width: 767px)" srcSet={mobileImg.srcSet} sizes="100vw" />
            <img {...desktopImg} loading="eager" fetchPriority="high" />
          </picture>
        )}

        {loaded && (
          <div className="ah-in">
            {(line1 || line2 || line3) && (
              <h1 className={`ah-h1 ${heroDisplay.className}`}>
                {line1 && <span className="ah-l1">{headline(line1)}</span>}
                {line2 && <span className="ah-l2">{headline(line2)}</span>}
                {line3 && <span className="ah-l3">{headline(line3)}</span>}
              </h1>
            )}
            {subline && <p className="ah-sub">{subline}</p>}
            {badge && <span className="ah-badge">{badge}</span>}
            <div className="ah-btns">
              <button onClick={onOrderClick} className="ah-btn" style={{ background: primary }}>Order Now →</button>
              <button onClick={onOrderClick} className="ah-btn" style={{ background: '#FDFBF5' }}>View Menu</button>
            </div>
            {chips.length > 0 && (
              <div className="ah-chips">
                {chips.map(c => <button key={c} onClick={onOrderClick} className="ah-chip">{c}</button>)}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
