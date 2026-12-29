import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { phpLanguage } from '@codemirror/lang-php'
import { bracketMatching, HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers } from '@codemirror/view'
import { tags } from '@lezer/highlight'

const colors = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--php-keyword)' },
  { tag: [tags.string, tags.number], color: 'var(--php-string)' },
  { tag: [tags.function(tags.variableName), tags.propertyName, tags.className], color: 'var(--php-method)' },
  { tag: tags.comment, color: 'var(--vp-c-text-2)', fontStyle: 'italic' },
])

export function createEditor(parent: HTMLElement, doc: string, label: string, onChange: (code: string) => void) {
  const extensions = [
    phpLanguage.configure({ top: 'Program' }), lineNumbers(), EditorView.lineWrapping, history(), bracketMatching(),
    syntaxHighlighting(colors), keymap.of([...defaultKeymap, ...historyKeymap]),
    EditorState.tabSize.of(4),
    EditorView.contentAttributes.of({ 'aria-label': label, 'aria-keyshortcuts': 'Control+Enter Meta+Enter' }),
    EditorView.updateListener.of(update => {
      if (update.docChanged) onChange(update.state.doc.toString())
    }),
  ]
  const view = new EditorView({ parent, doc, extensions })
  return {
    replace(value: string) {
      doc = value
      view.setState(EditorState.create({ doc, extensions }))
    },
    selectAll() {
      view.focus()
      view.dispatch({ selection: { anchor: 0, head: view.state.doc.length } })
    },
    reset: () => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: doc } }),
    destroy: () => view.destroy(),
  }
}
