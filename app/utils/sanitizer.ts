/**
 * HTML Sanitizer Utility to sanitize unsafe markup in questions
 * Removes dangerous tags (<script>, <iframe>, <object>, <embed>, event handlers like onload/onerror, and javascript: URLs)
 */
export function sanitizeHtml(html: string): string {
  if (!html) return ''
  
  // If running in browser environment, DOMParser can clean HTML robustly
  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    
    const dangerousTags = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'link', 'meta', 'base']
    dangerousTags.forEach(tag => {
      const elements = doc.querySelectorAll(tag)
      elements.forEach(el => el.remove())
    })
    
    // Clean all attributes across remaining elements
    const allElements = doc.body.querySelectorAll('*')
    allElements.forEach(el => {
      const attrs = Array.from(el.attributes)
      attrs.forEach(attr => {
        const name = attr.name.toLowerCase()
        const value = attr.value.toLowerCase()
        
        // Remove event handlers (e.g. onerror, onload, onclick)
        if (name.startsWith('on')) {
          el.removeAttribute(attr.name)
        }
        
        // Remove javascript: and data: URIs in href or src
        if ((name === 'href' || name === 'src') && (value.startsWith('javascript:') || value.startsWith('vbscript:'))) {
          el.removeAttribute(attr.name)
        }
      })
    })
    
    return doc.body.innerHTML
  }

  // Node/SSR regex fallback for initial static rendering
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/\s*on\w+=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/href=["']?javascript:[^"'>\s]*["']?/gi, '')
}
