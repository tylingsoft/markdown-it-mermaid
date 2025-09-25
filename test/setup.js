// Test environment setup
// This file sets up the DOM environment for testing with Mermaid v10+

const isNodeEnv = typeof window === 'undefined'

if (isNodeEnv) {
  try {
    // Setup DOM environment for Node.js testing
    const { JSDOM } = require('jsdom')
    const DOMPurify = require('dompurify')

    // Create a proper DOM environment
    const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
      url: 'http://localhost',
      pretendToBeVisual: true,
      resources: 'usable'
    })

    // Setup globals
    global.window = dom.window
    global.document = dom.window.document
    global.navigator = dom.window.navigator

    // Setup DOMPurify with the JSDOM window
    global.DOMPurify = DOMPurify(dom.window)

    // Add any missing APIs that Mermaid might need
    if (!global.window.Element.prototype.closest) {
      global.window.Element.prototype.closest = function(selector) {
        let element = this
        while (element && element.nodeType === 1) {
          if (element.matches(selector)) return element
          element = element.parentNode
        }
        return null
      }
    }

    console.log('✅ DOM environment setup complete')
  } catch (error) {
    console.warn('⚠️  DOM setup failed (this is OK for Mermaid v8-v9):', error.message)
  }
}