/**
 * Safely resolves an account avatar from either:
 * - Node.js Mongoose Buffer JSON ({ type: 'Buffer', data: number[] })
 * - .NET base64 string
 * - Data URI or HTTP URL
 * Falls back to /default-avatar.png
 */
export function resolveAvatarSrc(avatar) {
  if (!avatar) return '/default-avatar.png'
  if (typeof avatar === 'string') {
    if (avatar.startsWith('data:') || avatar.startsWith('http') || avatar.startsWith('/')) {
      return avatar
    }
    return `data:image/png;base64,${avatar}`
  }

  const contentType = avatar.contentType || 'image/png'
  const raw = avatar.data

  if (!raw) return '/default-avatar.png'
  if (typeof raw === 'string') {
    if (raw.startsWith('data:')) return raw
    return `data:${contentType};base64,${raw}`
  }

  // Node Buffer serialized to JSON: { type: 'Buffer', data: [...] } or plain array
  const bytes = Array.isArray(raw) ? raw : Array.isArray(raw.data) ? raw.data : null
  if (bytes && bytes.length > 0) {
    let binary = ''
    const chunkSize = 0x8000
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.slice(i, i + chunkSize))
    }
    return `data:${contentType};base64,${btoa(binary)}`
  }

  return '/default-avatar.png'
}
