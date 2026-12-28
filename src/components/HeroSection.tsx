'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import localFont from 'next/font/local'
import { createClient } from '@/lib/supabase'
import { RESTAURANT_ID } from '@/lib/restaurant'

const heroSerif = localFont({ src: '../fonts/dm-serif-display-400.woff2', weight: '400', display: 'swap' })

interface HeroProps {
  onOrderClick: () => void
}

// Store names look like "Angie's Kebabs & Burgers - St Albans"; keep the area part.
const areaName = (name: string) => String(name || '').split(/\s+-\s+/).pop()?.trim() || ''

export default function HeroSection({ onOrderClick }: HeroProps) {
  const [settings, setSettings] = useState<any>({})
  const [gallery, setGallery] = useState<any[]>([])
  const [areas, setAreas] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const CACHE_KEY = `hero_cache_v2_${RESTAURANT_ID}`
    const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

    try {
      const cached = localStorage.getItem(CACHE_KEY)
      if (cached) {
        const { data, ts } = JSON.parse(cached)
        if (Date.now() - ts < CACHE_TTL) {
          setSettings(data.settings)
          setGallery(data.gallery)
          setAreas(data.areas || [])
          setLoaded(true)
        }
      }
    } catch {}

    const supabase = createClient()
    Promise.all([
      supabase.from('settings').select('*').eq('restaurant_id', RESTAURANT_ID),
      supabase.from('gallery').select('*').eq('restaurant_id', RESTAURANT_ID).limit(4),
      supabase.from('locations').select('name').eq('restaurant_id', RESTAURANT_ID).eq('is_active', true),
    ]).then(([{ data: settingsData }, { data: galleryData }, { data: locData }]) => {
      const map: any = {}
      settingsData?.forEach((r: any) => { map[r.key] = r.value })
      const areaList = (locData || []).map((l: any) => areaName(l.name)).filter(Boolean)
      setSettings(map)
      setGallery(galleryData || [])
      setAreas(areaList)
      setLoaded(true)
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          data: { settings: map, gallery: galleryData || [], areas: areaList },
          ts: Date.now(),
        }))
      } catch {}
    })
  }, [])

  const title1 = (settings.hero_title1 || '').trim()
  const title2 = (settings.hero_title2 || '').trim()
  const subline = (settings.hero_title3 || settings.tagline || '').trim()
  const primaryColor = settings.primary_color || '#F4C400'
  // Admin "Hero Images" → hero_image1 is the main picture; gallery is the fallback.
  const heroImage = settings.hero_image1 || gallery[0]?.image_url || ''

  return (
    <section className="pt-16" style={{ background: '#1c1712' }}>
      <style>{`
        .ah-hero { position: relative; overflow: hidden; display: flex; align-items: flex-end; justify-content: center;
          min-height: 640px; height: calc(100svh - 64px); max-height: 820px; text-align: center; color: #fff; }
        .ah-shade { position: absolute; inset: 0; pointer-events: none;
          background: linear-gradient(to bottom, rgba(0,0,0,.12) 0%, rgba(0,0,0,.22) 40%, rgba(0,0,0,.72) 100%); }
        .ah-in { position: relative; width: 100%; max-width: 900px; padding: 0 20px 44px; }
        .ah-h1 { font-size: 64px; line-height: 1.02; text-transform: uppercase; letter-spacing: .01em;
          text-shadow: 0 2px 18px rgba(0,0,0,.35); margin: 0; }
        .ah-h1 em { font-style: normal; display: block; text-transform: none; }
        .ah-sub { font-size: 19px; margin: 14px 0 26px; color: rgba(255,255,255,.92); }
        .ah-btns { display: flex; gap: 14px; justify-content: center; }
        .ah-btn { padding: 16px 34px; border-radius: 999px; font-weight: 700; font-size: 16px; white-space: nowrap;
          transition: transform .15s, background-color .15s; }
        .ah-btn:active { transform: scale(.97); }
        .ah-p { color: #1A1B18; }
        .ah-p:hover { filter: brightness(.94); }
        .ah-s { border: 2px solid #fff; color: #fff; background: transparent; }
        .ah-s:hover { background: rgba(255,255,255,.12); }
        .ah-locs { margin: 24px auto 0; padding-top: 16px; border-top: 1px solid rgba(255,255,255,.28);
          font-size: 14px; color: rgba(255,255,255,.88); }
        .ah-sk { position: absolute; inset: 0; background: linear-gradient(90deg,#2a231b 25%,#3a3026 50%,#2a231b 75%);
          background-size: 800px 100%; animation: ahsh 1.5s infinite; }
        @keyframes ahsh { 0% { background-position: -400px 0 } 100% { background-position: 400px 0 } }
        @media (max-width: 640px) {
          .ah-hero { min-height: 560px; height: calc(100svh - 64px); max-height: 760px; }
          .ah-shade { background: linear-gradient(to bottom, rgba(0,0,0,0) 25%, rgba(0,0,0,.45) 55%, rgba(0,0,0,.8) 100%); }
          .ah-in { padding-bottom: 30px; }
          .ah-h1 { font-size: 36px; text-shadow: 0 2px 20px rgba(0,0,0,.5); }
          .ah-sub { font-size: 16px; margin: 10px 0 22px; }
          .ah-btns { gap: 10px; }
          .ah-btn { padding: 14px 18px; font-size: 14px; }
          .ah-locs { font-size: 13px; }
        }
      `}</style>

      <div className="ah-hero">
        {heroImage ? (
          <Image
            src={heroImage}
            alt={title2 || title1 || 'Our food'}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: 'center' }}
          />
        ) : !loaded ? (
          <div className="ah-sk" />
        ) : null}
        <div className="ah-shade" />

        {loaded && (
          <div className="ah-in">
            {(title1 || title2) && (
              <h1 className={`ah-h1 ${heroSerif.className}`}>
                {title1}
                {title2 && <em style={{ color: primaryColor }}>{title2}</em>}
              </h1>
            )}
            {subline && <p className="ah-sub">{subline}</p>}
            <div className="ah-btns">
              <button onClick={onOrderClick} className="ah-btn ah-p" style={{ background: primaryColor }}>
                ORDER ONLINE NOW →
              </button>
              <button onClick={onOrderClick} className="ah-btn ah-s">
                View Menu
              </button>
            </div>
            {areas.length > 0 && (
              <p className="ah-locs">📍 {areas.join(' · ')}</p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
