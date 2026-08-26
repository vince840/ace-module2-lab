function isSafeExpression (code) {
  // 1. Strip string literals safely
  const stringRegex = /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g
  const skeleton = code.replace(stringRegex, '').trim()
  console.log('Code:', code)
  console.log('Skeleton:', JSON.stringify(skeleton))

  // 2. Check for blocked dangerous keywords/words anywhere in the skeleton
  const blockedWords = [
    'global', 'process', 'require', 'eval', 'Function', 'constructor',
    'prototype', '__proto__', 'globalThis', 'module', 'exports',
    'window', 'document', 'setTimeout', 'setInterval', 'setImmediate'
  ]
  for (const word of blockedWords) {
    const wordRegex = new RegExp(`\\b${word}\\b`, 'i')
    if (wordRegex.test(skeleton)) {
      console.log('  Blocked word:', word)
      return false
    }
  }

  // 3. Forbid member access (dot, brackets) in the skeleton
  if (skeleton.includes('.') || skeleton.includes('[') || skeleton.includes(']')) {
    console.log('  Contains member access dot/bracket')
    return false
  }

  // 4. Forbid function calls (identifier followed by open parenthesis)
  if (/[a-zA-Z_\$][a-zA-Z0-9_\$]*\s*\(/.test(skeleton)) {
    console.log('  Contains function call')
    return false
  }

  // 5. Make sure the skeleton only contains allowed characters:
  // a-z, A-Z, 0-9, _, $, +, -, *, /, %, (, ), space, !, ?, :
  if (/[^a-zA-Z0-9_\$\s+\-*\/%()!?:]/.test(skeleton)) {
    console.log('  Contains disallowed characters')
    return false
  }

  return true
}

console.log('7*7:', isSafeExpression('7*7'))
console.log('not_defined:', isSafeExpression('not_a_defined_symbol'))
console.log('string_literal:', isSafeExpression('"<script>alert(`xss`)</script>"'))
console.log('exploit1:', isSafeExpression("global.process.mainModule.require('child_process').execSync('id').toString()"))
console.log('exploit2:', isSafeExpression('constructor.prototype'))
