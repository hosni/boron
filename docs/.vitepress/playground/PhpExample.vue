<script lang="ts">
import type { Assets } from './worker'

// Editors on the same page can reuse the compiled module and read-only files.
let assets: Assets | undefined
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { labels } from './labels'
import { phpVersion } from './generated/runtime.json'
import type { createEditor } from './editor'

const props = defineProps<{ initial: string }>()
const { lang } = useData()
const t = computed(() => labels[lang.value.split('-')[0] as keyof typeof labels] ?? labels.en)
const code = ref(props.initial)
const host = ref<HTMLElement>()
const ready = ref(false)
const copied = ref(false)
type Status = 'loading' | 'running' | 'output' | 'error' | 'stopped' | 'timeout' | 'limit' | 'failed'
const status = ref<Status>()
const text = ref('')
const busy = computed(() => status.value === 'loading' || status.value === 'running')
let editor: ReturnType<typeof createEditor> | undefined
let worker: Worker | undefined
let timer: number
let copyTimer: number

onMounted(async () => {
  const { createEditor } = await import('./editor')
  if (!host.value) return
  editor = createEditor(host.value, props.initial, t.value.edit, value => {
    code.value = value
    finish()
  })
  ready.value = true
})

// Keep compiled assets across example changes, but discard the previous run and undo history.
// Leave the editor alone if the visitor has already changed the generated example.
watch(() => props.initial, (source, previous) => {
  if (previous !== undefined && code.value !== previous && code.value !== source) return
  finish()
  code.value = source
  copied.value = false
  editor?.replace(source)
})

function finish(next?: Status, output = '') {
  window.clearTimeout(timer)
  worker?.terminate()
  worker = undefined
  status.value = next
  text.value = output
}

function run() {
  if (worker || !code.value.trim()) return
  status.value = 'loading'
  text.value = ''
  try {
    // A fresh worker per run keeps PHP state and filesystem changes isolated.
    const current = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    worker = current
    timer = window.setTimeout(() => finish('failed'), 60000)
    current.onerror = () => finish('failed')
    current.onmessage = ({ data }) => {
      if (worker !== current) return
      if (data.type === 'running') {
        assets ??= data.assets
        status.value = 'running'
        window.clearTimeout(timer)
        timer = window.setTimeout(() => finish('timeout'), 5000)
      } else {
        finish(data.type, data.text)
      }
    }
    current.postMessage({ source: code.value, assets })
  } catch {
    finish('failed')
  }
}

async function copy() {
  try {
    await navigator.clipboard.writeText(code.value)
  } catch {
    editor?.selectAll()
    return
  }
  copied.value = true
  window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => { copied.value = false }, 1800)
}

function reset() {
  editor?.reset()
  finish()
}

onBeforeUnmount(() => {
  finish()
  window.clearTimeout(copyTimer)
  editor?.destroy()
})
</script>

<template>
  <div class="php-example" @keydown.ctrl.enter.prevent="run" @keydown.meta.enter.prevent="run">
    <div class="toolbar">
      <span class="hint">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 4 4 4M4 20l5-1L21 7a2.83 2.83 0 0 0-4-4L5 15z"/></svg>
        <span>
          {{ t.edit }}
          <small class="runtime" dir="ltr">PHP {{ phpVersion }}<span> · WebAssembly</span></small>
        </span>
      </span>
      <button type="button" :title="copied ? t.copied : t.copy" :aria-label="copied ? t.copied : t.copy" @click="copy">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="copied" d="m4 12 5 5L20 6"/>
          <path v-else d="M9 9h12v12H9zM15 6V3H3v12h3"/>
        </svg>
      </button>
      <button type="button" :title="t.reset" :aria-label="t.reset" :disabled="!status && code === initial" @click="reset">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/></svg>
      </button>
      <button type="button" class="run" :class="{ stop: busy }" :disabled="!code.trim()"
        :title="busy ? t.stop : t.run + ' (Ctrl/⌘ + Enter)'" @click="busy ? finish('stopped') : run()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" :d="busy ? 'M5 5h14v14H5z' : 'M6 4v16l13-8z'"/></svg>
        {{ busy ? t.stop : t.run }}
      </button>
    </div>
    <div ref="host" dir="ltr" class="source"></div>
    <pre v-if="!ready" dir="ltr">{{ initial }}</pre>
    <div role="status" aria-live="polite">
      <div v-if="status" class="result" :class="{ problem: ['error', 'failed', 'timeout', 'limit'].includes(status) }">
        <strong>{{ t[status] }}</strong>
        <pre v-if="text" dir="ltr">{{ text }}</pre>
        <span v-else-if="status === 'output'"> {{ t.empty }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.php-example {
  --php-keyword: #9144aa;
  --php-string: #09685a;
  --php-method: #2557a4;
  margin: 20px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  overflow: hidden;
  background: var(--vp-code-block-bg);
}
.dark .php-example {
  --php-keyword: #d6a2ff;
  --php-string: #81daca;
  --php-method: #97c1ff;
}
.toolbar, .hint, button { display: flex; align-items: center; gap: 6px; }
.toolbar {
  padding: 10px 12px;
  background: var(--vp-c-bg);
  border-bottom: 1px solid var(--vp-c-divider);
}
.hint { margin-inline-end: auto; color: var(--php-string); font-size: 14px; font-weight: 600; line-height: 1.5; }
.runtime { display: block; font: 12px/1.5 var(--vp-font-family-base); font-feature-settings: normal; color: var(--vp-c-text-2); }
.hint:dir(rtl) .runtime { text-align: right; }
svg { width: 17px; height: 17px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
button { justify-content: center; min-width: 34px; min-height: 34px; border-radius: 7px; color: var(--vp-c-text-2); }
button:disabled { opacity: .45; cursor: default; }
button:hover:enabled { background: var(--vp-c-default-soft); }
button.run { padding: 0 14px; background: #0f766e; color: white; font-size: 14px; font-weight: 600; white-space: nowrap; }
button.run:hover:enabled { background: #115e59; }
button.stop, button.stop:hover:enabled { background: #ae3636; }
.source, pre { text-align: left; }
pre, .source :deep(.cm-scroller) { margin: 0; font: 14px/1.75 var(--vp-font-family-mono); max-height: 440px; overflow: auto; }
.php-example[data-occasion] > pre, .php-example[data-occasion] .source :deep(.cm-scroller) {
  max-height: none;
  line-height: 1.55;
}
.source :deep(.cm-content) { padding: 14px 12px; caret-color: var(--vp-c-text-1); }
.source :deep(.cm-gutters) { background: transparent; color: var(--vp-c-text-2); border-color: var(--vp-c-divider); padding: 0 6px; }
.source :deep(.cm-focused) { outline: 2px solid var(--vp-c-brand-2); outline-offset: -2px; }
.source :deep(.cm-editor .cm-selectionBackground), .source :deep(.cm-content ::selection) { background: var(--vp-c-brand-soft); }
pre { padding: 14px 18px; white-space: pre-wrap; overflow-wrap: anywhere; }
.result { padding: 12px 18px; font-size: 14px; background: var(--vp-c-bg); border-top: 1px solid var(--vp-c-divider); }
.result strong { color: var(--php-string); }
.result pre { font-feature-settings: normal; padding: 6px 0 0; font-family: var(--vp-font-family-base); white-space: pre-wrap; overflow-wrap: anywhere; unicode-bidi: plaintext; }
.problem strong { color: var(--vp-c-danger-1); }
@media (max-width: 540px) {
  .toolbar { flex-wrap: wrap; gap: 3px; padding: 8px; }
  .hint { font-size: 13px; flex: 1; }
  .hint svg, .runtime span { display: none; }
  button.run { padding: 0 9px; }
  pre, .source :deep(.cm-scroller) { font-size: 13px; }
}
</style>
