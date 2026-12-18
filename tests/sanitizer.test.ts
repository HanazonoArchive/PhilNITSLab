import test from 'node:test'
import assert from 'node:assert/strict'
import { sanitizeHtml } from '../app/utils/sanitizer.ts'

test('sanitizeHtml strips script tags, iframes, inline handlers, and javascript URLs', () => {
  const dirty = '<p onclick="alert(1)">Hello <script>evil()</script><iframe src="https://x.test"></iframe><a href="javascript:alert(2)">link</a></p>'
  const clean = sanitizeHtml(dirty)

  assert.doesNotMatch(clean, /<script/i)
  assert.doesNotMatch(clean, /<iframe/i)
  assert.doesNotMatch(clean, /onclick/i)
  assert.doesNotMatch(clean, /javascript:/i)
  assert.match(clean, /Hello/)
})

test('sanitizeHtml preserves safe formatting markup and handles empty input', () => {
  assert.equal(sanitizeHtml(''), '')
  const safe = '<p>Compute <code>2 + 2</code>.</p>'
  assert.equal(sanitizeHtml(safe), safe)
})
