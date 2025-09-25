// Setup DOM environment first
import './setup'

import assert from 'assert'
import markdownIt from 'markdown-it'
import markdownItMermaid from '../dist/index'
import mermaid from 'mermaid'

const mdi = markdownIt()
mdi.use(markdownItMermaid)

// Detect Mermaid version
const getMermaidVersion = () => {
  if (mermaid.version) return mermaid.version
  if (mermaid.mermaidAPI && mermaid.mermaidAPI.getVersion) {
    return mermaid.mermaidAPI.getVersion()
  }
  return 'unknown'
}

const mermaidVersion = getMermaidVersion()
const majorVersion = parseInt(mermaidVersion.split('.')[0]) || 0

console.log(`\n🧪 Comprehensive Test Suite for markdown-it-mermaid`)
console.log(`📦 Testing with Mermaid version: ${mermaidVersion}`)
console.log('=' .repeat(60))

let testsPassed = 0
let testsFailed = 0

function test(name, fn) {
  try {
    fn()
    console.log(`✅ ${name}`)
    testsPassed++
  } catch (error) {
    console.log(`❌ ${name}: ${error.message}`)
    testsFailed++
  }
}

// ==========================================
// 1. Basic Markdown Tests
// ==========================================
console.log('\n📝 Basic Markdown Tests:')

test('Should render H1 heading', () => {
  assert(mdi.render('# Hello').trim() === '<h1>Hello</h1>')
})

test('Should render paragraph', () => {
  assert(mdi.render('Hello world').trim() === '<p>Hello world</p>')
})

test('Should render regular code block', () => {
  const result = mdi.render('```\nconst x = 1\n```')
  assert(result.includes('<pre><code>'))
  assert(result.includes('const x = 1'))
})

// ==========================================
// 2. Mermaid Detection Tests
// ==========================================
console.log('\n🔍 Mermaid Detection Tests:')

test('Should detect mermaid block with explicit language', () => {
  const result = mdi.render('```mermaid\ngraph TD\n    A --> B\n```')
  assert(result.includes('class="mermaid"'))
})

test('Should detect graph TD without language specifier', () => {
  const result = mdi.render('```\ngraph TD\n    A --> B\n```')
  assert(result.includes('class="mermaid"'))
})

test('Should detect graph LR', () => {
  const result = mdi.render('```\ngraph LR\n    A --> B\n```')
  assert(result.includes('class="mermaid"'))
})

test('Should detect graph TB', () => {
  const result = mdi.render('```\ngraph TB\n    A --> B\n```')
  assert(result.includes('class="mermaid"'))
})

test('Should detect graph BT', () => {
  const result = mdi.render('```\ngraph BT\n    A --> B\n```')
  assert(result.includes('class="mermaid"'))
})

test('Should detect graph RL', () => {
  const result = mdi.render('```\ngraph RL\n    A --> B\n```')
  assert(result.includes('class="mermaid"'))
})

// ==========================================
// 3. Diagram Types Tests
// ==========================================
console.log('\n📊 Diagram Types Tests:')

test('Should render flowchart (graph)', () => {
  const result = mdi.render(`\`\`\`
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[OK]
    B -->|No| D[End]
\`\`\``)
  assert(result.includes('class="mermaid"'))
})

test('Should render sequence diagram', () => {
  const result = mdi.render(`\`\`\`
sequenceDiagram
    participant Alice
    participant Bob
    Alice->>Bob: Hello Bob
    Bob-->>Alice: Hi Alice
\`\`\``)
  assert(result.includes('class="mermaid"'))
})

test('Should render gantt chart', () => {
  const result = mdi.render(`\`\`\`
gantt
    title Project Timeline
    dateFormat YYYY-MM-DD
    section Phase 1
    Task 1 :a1, 2024-01-01, 30d
    Task 2 :after a1, 20d
\`\`\``)
  assert(result.includes('class="mermaid"'))
})

// Version-specific diagram types
if (majorVersion >= 9) {
  test('Should render class diagram', () => {
    const result = mdi.render(`\`\`\`mermaid
classDiagram
    class Animal
    Animal : +int age
    Animal : +String gender
    Animal: +isMammal()
\`\`\``)
    assert(result.includes('class="mermaid"'))
  })

  test('Should render state diagram', () => {
    const result = mdi.render(`\`\`\`mermaid
stateDiagram-v2
    [*] --> Still
    Still --> [*]
    Still --> Moving
    Moving --> Still
\`\`\``)
    assert(result.includes('class="mermaid"'))
  })

  test('Should render ER diagram', () => {
    const result = mdi.render(`\`\`\`mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
\`\`\``)
    assert(result.includes('class="mermaid"'))
  })

  test('Should render journey diagram', () => {
    const result = mdi.render(`\`\`\`mermaid
journey
    title My working day
    section Go to work
      Make tea: 5: Me
      Go upstairs: 3: Me
      Do work: 1: Me, Cat
\`\`\``)
    assert(result.includes('class="mermaid"'))
  })

  test('Should render pie chart', () => {
    const result = mdi.render(`\`\`\`mermaid
pie title Pets adopted
    "Dogs" : 386
    "Cats" : 85
    "Rats" : 15
\`\`\``)
    assert(result.includes('class="mermaid"'))
  })
}

// Flowchart syntax (v10+)
if (majorVersion >= 10) {
  test('Should render flowchart (new syntax)', () => {
    const result = mdi.render(`\`\`\`mermaid
flowchart TD
    A[Start] --> B{Is it?}
    B -->|Yes| C[OK]
    B -->|No| D[End]
\`\`\``)
    assert(result.includes('class="mermaid"'))
  })

  test('Should render flowchart LR', () => {
    const result = mdi.render(`\`\`\`
flowchart LR
    A --> B --> C
\`\`\``)
    assert(result.includes('class="mermaid"'))
  })
}

// Git graph (v8.5+)
if (majorVersion >= 8) {
  test('Should render git graph', () => {
    const result = mdi.render(`\`\`\`mermaid
gitGraph
    commit
    commit
    branch develop
    checkout develop
    commit
    commit
    checkout main
    merge develop
    commit
\`\`\``)
    assert(result.includes('class="mermaid"'))
  })
}

// ==========================================
// 4. Edge Cases & Complex Syntax
// ==========================================
console.log('\n🔧 Edge Cases & Complex Syntax:')

test('Should handle graph with semicolon', () => {
  const result = mdi.render(`\`\`\`
graph TD;
    A-->B;
    A-->C;
    B-->D;
\`\`\``)
  assert(result.includes('class="mermaid"'))
})

test('Should handle special characters in labels', () => {
  const result = mdi.render(`\`\`\`mermaid
graph TD
    A["Label with (parentheses)"] --> B["Label with [brackets]"]
    B --> C["Label with 'quotes'"]
\`\`\``)
  assert(result.includes('class="mermaid"'))
})

test('Should handle multi-line labels', () => {
  const result = mdi.render(`\`\`\`mermaid
graph TD
    A["Line 1<br/>Line 2"] --> B
\`\`\``)
  assert(result.includes('class="mermaid"'))
})

test('Should handle subgraphs', () => {
  const result = mdi.render(`\`\`\`mermaid
graph TD
    subgraph one
    a1-->a2
    end
    subgraph two
    b1-->b2
    end
\`\`\``)
  assert(result.includes('class="mermaid"'))
})

// ==========================================
// 5. Error Handling Tests
// ==========================================
console.log('\n⚠️  Error Handling Tests:')

test('Should not render non-mermaid code as mermaid', () => {
  const result = mdi.render(`\`\`\`
function test() {
  return true;
}
\`\`\``)
  assert(!result.includes('class="mermaid"'))
  assert(result.includes('<pre><code>'))
})

test('Should not render invalid diagram type', () => {
  const result = mdi.render(`\`\`\`
invalidDiagramType
    Some content here
\`\`\``)
  assert(!result.includes('class="mermaid"'))
})

test('Should handle completely invalid syntax', () => {
  const result = mdi.render(`\`\`\`mermaid
this is not valid mermaid syntax at all
\`\`\``)
  // For v11+, we skip parse and use pattern matching
  // Invalid syntax should be rendered as regular code block
  assert(result.includes('<pre>') || result.includes('<code>'))
})

// Version-specific error handling
if (majorVersion >= 10) {
  test('Should show error for invalid graph syntax (v10+)', () => {
    const result = mdi.render(`\`\`\`
graph INVALID_DIRECTION
    A --> B
\`\`\``)
    assert(result.includes('<pre>'))
  })
}

// ==========================================
// 6. Mixed Content Tests
// ==========================================
console.log('\n🎨 Mixed Content Tests:')

test('Should handle multiple mermaid blocks', () => {
  const result = mdi.render(`
# Document

\`\`\`mermaid
graph TD
    A --> B
\`\`\`

Some text here.

\`\`\`
sequenceDiagram
    Alice->>Bob: Hello
\`\`\`

More text.
`)
  // Count occurrences of mermaid class
  const count = (result.match(/class="mermaid"/g) || []).length
  assert(count === 2)
})

test('Should handle mermaid and regular code blocks', () => {
  const result = mdi.render(`
\`\`\`javascript
console.log('test')
\`\`\`

\`\`\`mermaid
graph TD
    A --> B
\`\`\`
`)
  assert(result.includes('<pre><code class="language-javascript">'))
  assert(result.includes('class="mermaid"'))
})

// ==========================================
// 7. Configuration Tests
// ==========================================
console.log('\n⚙️  Configuration Tests:')

test('Should expose mermaid instance', () => {
  assert(mdi.mermaid !== undefined)
})

test('Should expose version info', () => {
  assert(mdi.mermaidVersion !== undefined)
})

// ==========================================
// 8. Special Characters & Encoding
// ==========================================
console.log('\n🔤 Special Characters & Encoding:')

test('Should handle HTML entities in labels', () => {
  const result = mdi.render(`\`\`\`mermaid
graph TD
    A["&lt;div&gt;"] --> B["&amp; symbol"]
\`\`\``)
  assert(result.includes('class="mermaid"'))
})

test('Should handle Unicode characters', () => {
  const result = mdi.render(`\`\`\`mermaid
graph TD
    A["中文"] --> B["日本語"]
    B --> C["한국어"]
    C --> D["🎉 Emoji"]
\`\`\``)
  assert(result.includes('class="mermaid"'))
})

// ==========================================
// 9. Performance Tests
// ==========================================
console.log('\n⚡ Performance Tests:')

test('Should handle large diagrams', () => {
  let nodes = ''
  for (let i = 0; i < 50; i++) {
    nodes += `    A${i} --> B${i}\n`
  }
  const result = mdi.render(`\`\`\`mermaid
graph TD
${nodes}\`\`\``)
  assert(result.includes('class="mermaid"'))
})

// ==========================================
// Test Summary
// ==========================================
console.log('\n' + '=' .repeat(60))
console.log('📊 Test Summary:')
console.log(`   ✅ Passed: ${testsPassed}`)
console.log(`   ❌ Failed: ${testsFailed}`)
console.log(`   📦 Total:  ${testsPassed + testsFailed}`)
console.log('=' .repeat(60))

if (testsFailed > 0) {
  console.log('\n⚠️  Some tests failed!')
  process.exit(1)
} else {
  console.log('\n🎉 All tests passed!')
}