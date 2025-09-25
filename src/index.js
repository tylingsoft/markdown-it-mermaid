import mermaid from 'mermaid'

// Handle different mermaid export formats
const mermaidLib = mermaid.default || mermaid

// Version and environment detection
let mermaidVersion = null
const isNodeEnv = typeof window === 'undefined'
let domSetupDone = false

// Detect Mermaid version early
const detectVersion = () => {
  try {
    // Check if v11+ (has detectType function)
    if (mermaidLib.detectType) {
      return '11.0.0' // Assume v11+
    }
    // Check older versions
    if (mermaidLib.version) {
      return mermaidLib.version
    } else if (mermaidLib.mermaidAPI && mermaidLib.mermaidAPI.getVersion) {
      return mermaidLib.mermaidAPI.getVersion()
    }
  } catch (e) {
    // Version detection failed
  }
  return null
}

const getMajorVersion = (version) => {
  if (!version) return null
  const match = version.match(/^(\d+)/)
  return match ? parseInt(match[1]) : null
}

// Setup DOM environment for Node.js if needed (only for Mermaid v10+)
const setupDOM = () => {
  if (isNodeEnv && !domSetupDone) {
    const version = detectVersion()
    const majorVer = getMajorVersion(version)

    // Only setup DOM for v10+ which requires it
    if (majorVer && majorVer >= 10) {
      try {
        // Check if dependencies are available
        const { JSDOM } = require('jsdom')
        const DOMPurify = require('dompurify')
        const { window } = new JSDOM('')

        // Setup globals for Mermaid
        global.window = window
        global.document = window.document
        global.DOMPurify = DOMPurify(window)

        domSetupDone = true
        return true
      } catch (e) {
        // Dependencies not installed
        return false
      }
    }
  }
  return true
}

// Initialize based on environment and version
const initializeMermaid = () => {
  const version = detectVersion()
  const majorVer = getMajorVersion(version)
  const hasDOM = setupDOM()

  if (isNodeEnv) {
    try {
      if (majorVer && majorVer < 10) {
        // Older versions (v8-v9) don't need special security config
        mermaidLib.initialize({ startOnLoad: false })
      } else if (majorVer && majorVer >= 10) {
        // Newer versions need security config
        // For v11+, disable lazyLoadedDiagrams to prevent async parse
        mermaidLib.initialize({
          startOnLoad: false,
          securityLevel: hasDOM ? 'strict' : 'loose',
          lazyLoadedDiagrams: [] // Disable lazy loading to prevent async errors
        })
      } else {
        // Unknown version - try safe defaults
        mermaidLib.initialize({ startOnLoad: false })
      }
    } catch (e) {
      // Initialization failed - might not be needed for some versions
    }
  }
}

// Simple validation without requiring DOMPurify
const isValidMermaidSyntax = (code) => {
  // Basic syntax patterns that are always valid
  const validStarts = [
    /^graph\s+(TB|BT|RL|LR|TD)/,
    /^gantt\b/,
    /^sequenceDiagram\b/,
    /^classDiagram\b/,
    /^stateDiagram/,
    /^erDiagram\b/,
    /^journey\b/,
    /^gitGraph/,
    /^flowchart\s+(TB|BT|RL|LR|TD)/,
    /^pie\b/
  ]

  const trimmedCode = code.trim()
  return validStarts.some(pattern => pattern.test(trimmedCode))
}

// Detect version and initialize
mermaidVersion = detectVersion()
const majorVersion = getMajorVersion(mermaidVersion)

// For v11+, we skip parse entirely to avoid async errors
// The browser/client will handle the actual parsing

initializeMermaid()

const mermaidChart = (code) => {
  try {
    const majorVersion = getMajorVersion(mermaidVersion)

    // For Mermaid v11+ which uses async parse
    if (majorVersion && majorVersion >= 11) {
      // Don't use parse() for v11+ in sync context - it's async and will throw
      // Use pattern matching instead
      if (!isValidMermaidSyntax(code)) {
        // Not a valid mermaid diagram type - don't render as mermaid
        // This prevents client-side async parse errors
        return false // Return false to let markdown-it render as normal code block
      }
      return `<div class="mermaid">${code}</div>`
    }

    // For Mermaid v10 with potential DOM issues
    if (isNodeEnv && !domSetupDone && majorVersion && majorVersion === 10) {
      // Use simple syntax validation instead of parse
      if (!isValidMermaidSyntax(code)) {
        return `<pre>Parse error</pre>`
      }
      return `<div class="mermaid">${code}</div>`
    }

    // For older versions (v8-9) or when DOM is available
    try {
      if (mermaidLib.parse) {
        // Only use parse for v8-9 or v10 with DOM
        const result = mermaidLib.parse(code)

        // Check for sync parse errors
        if (result === false || (result && result.error)) {
          return `<pre>Parse error</pre>`
        }
      } else if (mermaidLib.mermaidAPI && mermaidLib.mermaidAPI.parse) {
        // Fallback for v8 using mermaidAPI
        try {
          mermaidLib.mermaidAPI.parse(code)
        } catch (parseErr) {
          if (parseErr.str) {
            return `<pre>${parseErr.str}</pre>`
          }
          return `<pre>Parse error</pre>`
        }
      }
    } catch (error) {
      // Parse failed - check error format
      if (error.str) {
        // Old Mermaid error format
        return `<pre>${error.str}</pre>`
      } else if (error.message) {
        // Check if it's a real parse error or UnknownDiagramError
        if (error.message.includes('No diagram type detected')) {
          // Not a mermaid diagram
          return `<pre><code>${code}</code></pre>`
        }
        return `<pre>${error.message}</pre>`
      } else {
        return `<pre>Parse error</pre>`
      }
    }

    return `<div class="mermaid">${code}</div>`
  } catch (error) {
    // Fallback for any unexpected errors
    const errorMsg = error.str || error.message || 'Parse error'
    return `<pre>${errorMsg}</pre>`
  }
}

const MermaidPlugin = (md) => {
  md.mermaid = mermaidLib
  md.mermaidVersion = mermaidVersion // Expose version for debugging

  mermaidLib.loadPreferences = (preferenceStore) => {
    let mermaidTheme = preferenceStore.get('mermaid-theme')
    if (mermaidTheme === undefined) {
      mermaidTheme = 'default'
    }
    let ganttAxisFormat = preferenceStore.get('gantt-axis-format')
    if (ganttAxisFormat === undefined) {
      ganttAxisFormat = '%Y-%m-%d'
    }
    mermaidLib.initialize({
      theme: mermaidTheme,
      gantt: { axisFormatter: [
        [ganttAxisFormat, (d) => {
          return d.getDay() === 1
        }]
      ]}
    })
    return {
      'mermaid-theme': mermaidTheme,
      'gantt-axis-format': ganttAxisFormat
    }
  }

  const temp = md.renderer.rules.fence.bind(md.renderer.rules)
  md.renderer.rules.fence = (tokens, idx, options, env, slf) => {
    const token = tokens[idx]
    const code = token.content.trim()
    if (token.info === 'mermaid') {
      const result = mermaidChart(code)
      // If mermaidChart returns false, fall back to default code block
      return result === false ? temp(tokens, idx, options, env, slf) : result
    }
    const firstLine = code.split(/\n/)[0].trim()
    if (firstLine === 'gantt' || firstLine === 'sequenceDiagram' || firstLine.match(/^graph (?:TB|BT|RL|LR|TD);?$/)) {
      const result = mermaidChart(code)
      // If mermaidChart returns false, fall back to default code block
      return result === false ? temp(tokens, idx, options, env, slf) : result
    }
    return temp(tokens, idx, options, env, slf)
  }
}

export default MermaidPlugin
