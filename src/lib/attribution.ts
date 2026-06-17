// 설치 귀인(방문→설치): Play 버튼 클릭 시 track-click 호출 → referrer가 부착된 Play URL로 이동.
// Android에서만 referrer 부착이 의미가 있으며(결정론적 귀인), iOS/데스크톱은 redirect_url=null →
// 기본 Play 링크로 폴백한다(귀인 없음, 방문은 GA4가 집계).
const FN_BASE = 'https://uvonbpeniprufdpmbhse.supabase.co/functions/v1'
const ANON =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV2b25icGVuaXBydWZkcG1iaHNlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTM5OTk3NjMsImV4cCI6MjAyOTU3NTc2M30.sQJhxfwR-bCCaVZHPtMC5yEjWgDBuQ071wHmmd_OXHY'
const PROJECT = 'time_with_me'

function detectPlatform(): string {
  const ua = navigator.userAgent || ''
  if (/android/i.test(ua)) return 'android'
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios'
  return 'unknown'
}

function readUtm(): Record<string, string> {
  const q = new URLSearchParams(window.location.search)
  const out: Record<string, string> = {}
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const v = q.get(k)
    if (v) out[k] = v
  }
  return out
}

// Play 스토어 <a>의 onClick에 연결. 기본 이동을 막고 track-click 결과 URL로 이동한다.
export async function goToPlayStore(e: { preventDefault(): void }, fallbackUrl: string): Promise<void> {
  e.preventDefault()
  let dest = fallbackUrl
  try {
    const r = await fetch(`${FN_BASE}/track-click`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: PROJECT, platform: detectPlatform(), ...readUtm() }),
    })
    const d = await r.json()
    if (d?.redirect_url) dest = d.redirect_url as string
  } catch {
    /* 네트워크 실패 시 기본 Play 링크로 폴백 */
  }
  window.location.href = dest
}
