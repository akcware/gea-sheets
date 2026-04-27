export type SubscriptionMode = 'naive' | 'current' | 'fixed'

export function getSubscriptionMode(): SubscriptionMode {
  if (typeof window === 'undefined') return 'current'
  const m = new URLSearchParams(window.location.search).get('mode')
  if (m === 'naive' || m === 'fixed') return m
  return 'current'
}
