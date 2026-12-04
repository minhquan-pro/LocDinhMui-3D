import { useState } from 'react'
import { isInAppBrowser } from '../lib/device.js'

const show = isInAppBrowser()
const android = /Android/i.test(navigator.userAgent)

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const input = document.createElement('textarea')
    input.value = text
    input.setAttribute('readonly', '')
    input.style.position = 'fixed'
    input.style.opacity = '0'
    document.body.appendChild(input)
    input.select()
    const ok = document.execCommand('copy')
    input.remove()
    return ok
  }
}

export default function InAppBanner() {
  const [open, setOpen] = useState(show)
  const [copied, setCopied] = useState(false)
  if (!open) return null

  const url = location.href.split('#')[0]
  const intent = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`

  return (
    <div
      role="region"
      aria-label="Mở bằng trình duyệt"
      className="fixed inset-x-3 top-3 z-50 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-muc bg-giay p-3 text-sm text-muc shadow-[4px_4px_0_#1a1a1a]"
    >
      <p className="flex-1 basis-48 font-medium">Mở bằng trình duyệt để xem bao lì xì 3D mượt hơn và tải ảnh dễ hơn.</p>
      {android && (
        <a href={intent} className="inline-flex min-h-10 items-center rounded-full bg-muc px-4 font-bold text-giay">
          Mở Chrome
        </a>
      )}
      <button
        type="button"
        onClick={async () => setCopied(await copy(url))}
        className="min-h-10 rounded-full border-2 border-muc px-4 font-bold"
        aria-live="polite"
      >
        {copied ? 'Đã chép link' : 'Chép link'}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Đóng"
        className="grid size-10 place-items-center rounded-full text-lg font-bold"
      >
        ×
      </button>
    </div>
  )
}
