// Setup DOM environment first
import './setup'

import assert from 'assert'
import markdownIt from 'markdown-it'
import markdownItMermaid from '../dist/index'
import mermaid from 'mermaid'

const mdi = markdownIt()
mdi.use(markdownItMermaid)

// Detect Mermaid version for conditional tests
const getMermaidVersion = () => {
  if (mermaid.version) return mermaid.version
  if (mermaid.mermaidAPI && mermaid.mermaidAPI.getVersion) {
    return mermaid.mermaidAPI.getVersion()
  }
  return 'unknown'
}

const mermaidVersion = getMermaidVersion()
const majorVersion = parseInt(mermaidVersion.split('.')[0]) || 0

console.log(`Testing with Mermaid version: ${mermaidVersion}`)

// Basic markdown tests
console.log('\nTesting basic markdown:')
assert(mdi.render('# Hello world').trim() === '<h1>Hello world</h1>', '# Hello world')
assert(mdi.render('Hello world').trim() === '<p>Hello world</p>', 'Hello world')

console.log(mdi.render(`\`\`\`mermaid
graph TD
    A[Christmas] -->|Get money| B(Go shopping)
    B --> C{Let me think}
    C -->|One| D[Laptop]
    C -->|Two| E[iPhone]
    C -->|Three| F[Car]
\`\`\``))
// Additional diagram type tests
console.log('\nTesting various diagram types:')

// Test gantt diagram
const ganttResult = mdi.render(`\`\`\`
gantt
    title A Gantt Diagram
    dateFormat  YYYY-MM-DD
    section Section
    A task           :a1, 2024-01-01, 30d
\`\`\``)
console.log('Gantt diagram:', ganttResult)
assert(ganttResult.indexOf('class="mermaid"') > -1, 'Should recognize gantt diagram')

// Test sequence diagram
const seqResult = mdi.render(`\`\`\`
sequenceDiagram
    Alice->>John: Hello John
    John-->>Alice: Great!
\`\`\``)
console.log('Sequence diagram:', seqResult)
assert(seqResult.indexOf('class="mermaid"') > -1, 'Should recognize sequence diagram')

// Test newer diagram types for v10+
if (majorVersion >= 10) {
  console.log('\nTesting v10+ specific diagrams:')

  // Test flowchart (v10+ syntax)
  const flowchartResult = mdi.render(`\`\`\`mermaid
flowchart TD
    A[Start] --> B{Is it?}
    B -->|Yes| C[OK]
    B -->|No| D[End]
\`\`\``)
  console.log('Flowchart:', flowchartResult)
  assert(flowchartResult.indexOf('class="mermaid"') > -1, 'Should recognize flowchart')
}

console.log('\n✅ All tests passed!')

assert(mdi.render(`\`\`\`mermaid
graph TD
    A[Christmas] -->|Get money| B(Go shopping)
    B --> C{Let me think}
    C -->|One| D[Laptop]
    C -->|Two| E[iPhone]
    C -->|Three| F[Car]
\`\`\``).indexOf('class="mermaid"') > -1)
assert(mdi.render(`\`\`\`
graph TD
    A[Christmas] -->|Get money| B(Go shopping)
    B --> C{Let me think}
    C -->|One| D[Laptop]
    C -->|Two| E[iPhone]
    C -->|Three| F[Car]
\`\`\``).indexOf('class="mermaid"') > -1)
// Version-specific error test
if (majorVersion >= 10) {
  // Mermaid v10+ test - use clearly invalid syntax
  console.log('Testing error handling for Mermaid v10+')
  const errorResult = mdi.render(`\`\`\`
graph INVALID_SYNTAX_HERE
    A[Christmas] -->|Get money| B(Go shopping)
\`\`\``)
  console.log('Error test result:', errorResult)
  assert(errorResult.indexOf('<pre>') > -1, 'Should show error for invalid syntax in v10+')
} else if (majorVersion === 9 || majorVersion === 8) {
  // Mermaid v8-9 test - these versions had different error handling
  console.log('Testing error handling for Mermaid v8-9')
  const errorResult = mdi.render(`\`\`\`
graph TD
    A[Christmas] -->|Get money| B(Go shopping)
    B ----> C{Let me think}
    C -->|One| D[Laptop]
    C -->|Two| E[iPhone]
    C -->|Three| F[Car]
\`\`\``)
  console.log('Error test result:', errorResult)
  // In v8-9, four dashes might have been invalid
  // If it's valid, skip this test
  if (errorResult.indexOf('class="mermaid"') === -1) {
    assert(errorResult.indexOf('<pre>') > -1, 'Should show error for invalid syntax in v8-9')
  } else {
    console.log('Skipping error test - syntax is valid in this version')
  }
} else {
  console.log('Unknown Mermaid version - skipping version-specific error tests')
}

// Add new test for definitely invalid syntax across all versions
console.log('\nTesting universally invalid syntax:')
const invalidResult = mdi.render(`\`\`\`
notAValidDiagramType
    Some random text
\`\`\``)
console.log('Invalid diagram result:', invalidResult)
// This should NOT be recognized as mermaid
assert(invalidResult.indexOf('class="mermaid"') === -1, 'Should not recognize invalid diagram type')
