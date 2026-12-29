import { RESTAURANT_ID } from '@/lib/restaurant'

// Launch content for the redesigned hero, per restaurant.
// Each value is used only while the admin panel still holds the pre-redesign one
// (`was`). As soon as someone edits that field in admin, the admin value wins.
// Once everything has been saved in admin, this file can be deleted.
type Launch = Record<string, { was: (v: string) => boolean; now: string }>

const is = (old: string) => (v: string) => v === old || v === ''
const oldUpload = (n: number) => (v: string) => v === '' || v.split('?')[0].endsWith(`/hero_${RESTAURANT_ID}_${n}.webp`)

const LAUNCH: Record<number, Launch> = {
  1: {
    hero_title2: { was: is('Kebabs • Burgers • HSPs • Wings'), now: 'Kebabs • Burgers' },
    hero_title3: { was: is('Unforgettable Flavour Since 2015.'), now: '& Legendary HSPs' },
    hero_subtitle: { was: is(''), now: 'Unforgettable flavour, freshly carved off the spit.' },
    hero_badge: { was: is("Melbourne's Favourite Halal Feast Since 2015"), now: '💯 Halal' },
    hero_image1: { was: oldUpload(1), now: '/hero/angies-desktop.jpg' },
    hero_image2: { was: oldUpload(2), now: '/hero/angies-phone-3.jpg' },
  },
}

export function withLaunchContent(settings: Record<string, any>) {
  const out = { ...settings }
  for (const [key, { was, now }] of Object.entries(LAUNCH[RESTAURANT_ID] || {})) {
    if (was(String(out[key] ?? '').trim())) out[key] = now
  }
  return out
}
