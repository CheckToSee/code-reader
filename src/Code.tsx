import hljs from 'highlight.js/lib/core'
import cpp from 'highlight.js/lib/languages/cpp'
import go from 'highlight.js/lib/languages/go'
import java from 'highlight.js/lib/languages/java'
import javascript from 'highlight.js/lib/languages/javascript'
import python from 'highlight.js/lib/languages/python'
import rust from 'highlight.js/lib/languages/rust'
import { memo } from 'react'
import type { Language } from './types'

// Registered under our own language ids, so they can be used directly below.
hljs.registerLanguage('python', python)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('go', go)
hljs.registerLanguage('rust', rust)
hljs.registerLanguage('java', java)
hljs.registerLanguage('cpp', cpp)

type Props = {
  code: string
  language: Language
}

/** Highlighted code with line numbers. memo skips the work on timer ticks. */
export const Code = memo(function Code({ code, language }: Props) {
  const html = hljs.highlight(code, { language }).value
  const lineNumbers = code.split('\n').map((_, index) => index + 1)

  return (
    <div className="code">
      <div className="line-numbers" aria-hidden="true">
        {lineNumbers.join('\n')}
      </div>
      {/* Safe: highlight.js escapes the code, which comes from our own JSON. */}
      <pre dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
})
