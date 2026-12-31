const extensions = {
  'application/pdf': 'pdf', 'video/mp4': 'mp4',
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg',
}

export function mediaDisposition(media, preview = false) {
  const action = media.mime === 'application/pdf' && !preview ? 'attachment' : 'inline'
  const ext = extensions[media.mime] || 'bin'
  // The storage key can be a UUID or a private Blob path. Never send it as the display name.
  const base = (media.originalName || media.name || '').split(/[/\\]/).pop()
    .toWellFormed().normalize('NFC')
    .replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/[<>:"|?*]/g, '_').trim().replace(/^[. ]+|[. ]+$/g, '')
  const suffix = base.match(/\.([a-z0-9]+)$/i)
  // Images may have been re-encoded. Keep the actual output extension.
  const compatible = suffix && (suffix[1].toLowerCase() === ext || (ext === 'jpg' && /^jpeg$/i.test(suffix[1])))
  const stem = (suffix ? base.slice(0, -suffix[0].length) : base) || 'download'
  const name = stem + (compatible ? suffix[0] : '.' + ext)
  const fallback = /^[\x20-\x7e]+$/.test(name) && !name.includes('%') ? name : 'download.' + ext
  const encoded = encodeURIComponent(name).replace(/['()*]/g, ch => '%' + ch.charCodeAt(0).toString(16).toUpperCase())
  return `${action}; filename="${fallback}"; filename*=UTF-8''${encoded}`
}
