const ALLOWED_TAGS = new Set([
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'a', 'span',
  'div', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'code', 'pre', 'hr'
])

export function sanitizeHtml(html) {
  if (!html || typeof html !== 'string') return ''
  if (typeof DOMParser === 'undefined') return html.replace(/<script[\s\S]*?<\/script>/gi, '')

  const doc = new DOMParser().parseFromString(html, 'text/html')
  const walk = (node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 1) {
        const tag = child.tagName.toLowerCase()
        if (!ALLOWED_TAGS.has(tag)) {
          child.remove()
          continue
        }
        for (const attr of Array.from(child.attributes)) {
          const name = attr.name.toLowerCase()
          const val = attr.value.trim()
          if (name.startsWith('on') || name === 'style' || name === 'srcdoc') {
            child.removeAttribute(attr.name)
          } else if (name === 'href') {
            if (!/^https?:|^mailto:|^tel:|^\/|^#/i.test(val)) {
              child.removeAttribute(attr.name)
            } else {
              child.setAttribute('rel', 'noopener noreferrer')
              child.setAttribute('target', '_blank')
            }
          } else if (!['class', 'colspan', 'rowspan'].includes(name)) {
            child.removeAttribute(attr.name)
          }
        }
        walk(child)
      }
    }
  }
  walk(doc.body)
  return doc.body.innerHTML
}
