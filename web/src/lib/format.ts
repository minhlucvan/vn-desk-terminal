// Display formatting only. Values come from invest output; nothing here derives a desk number.
export const pct = (x: number, d = 1, sign = true) => `${sign && x > 0 ? '+' : ''}${(x * 100).toFixed(d)}%`
export const price = (vnd: number) => (vnd / 1000).toFixed(2) // board convention: thousands of VND
export const millions = (vnd: number, d = 1) => `${(vnd / 1e6).toFixed(d)}M ₫`
export const signClass = (x: number) => (x > 0 ? 'text-up' : x < 0 ? 'text-down' : 'text-ink-2')
