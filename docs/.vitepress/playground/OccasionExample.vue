<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { exampleCode } from './examples'
import PhpExample from './PhpExample.vue'
import schedule from './generated/occasions.json'
import {
  calendarOrder, exampleMonth, exampleYear, localeOrder, localDay,
  parsePlaygroundQuery, playgroundSearch, previewDate, recommendations, shareState,
  type Language, type Occasion,
} from './occasions'

defineProps<{ initial: string }>()
const labels = {
  en: {
    occasion: 'Occasion', year: 'Year', month: 'Month', today: 'Today', nearby: 'Nearby',
    gregorian: 'Gregorian', jalali: 'Jalali', hijri: 'Hijri', source: 'Source', memorial: 'Remembrance',
    original: 'Original date', copy: 'Copy link', copied: 'Link copied', copyFailed: 'Could not copy the link',
    invalidEvent: 'That occasion is not in this playground.',
    invalidYear: 'That year is not available for this occasion.',
    invalidMonth: 'That month is not available for this occasion.',
    tomorrow: 'Tomorrow', inDays: (n: number) => `In ${n} days`,
  },
  fa: {
    occasion: 'مناسبت', year: 'سال', month: 'ماه', today: 'امروز', nearby: 'نزدیک‌ترین‌ها',
    gregorian: 'میلادی', jalali: 'خورشیدی', hijri: 'قمری', source: 'مبدأ', memorial: 'یادبود',
    original: 'تاریخ رویداد', copy: 'کپی پیوند', copied: 'پیوند کپی شد', copyFailed: 'کپی پیوند انجام نشد',
    invalidEvent: 'این مناسبت در آزمایشگاه نیست.',
    invalidYear: 'این سال برای این مناسبت در دسترس نیست.',
    invalidMonth: 'این ماه برای این مناسبت در دسترس نیست.',
    tomorrow: 'فردا', inDays: (n: number) => `${n.toLocaleString('fa')} روز دیگر`,
  },
  ar: {
    occasion: 'المناسبة', year: 'السنة', month: 'الشهر', today: 'اليوم', nearby: 'الأقرب',
    gregorian: 'الميلادي', jalali: 'الجلالي', hijri: 'الهجري', source: 'الأصل', memorial: 'ذكرى',
    original: 'تاريخ الحدث', copy: 'نسخ الرابط', copied: 'تم نسخ الرابط', copyFailed: 'تعذّر نسخ الرابط',
    invalidEvent: 'هذه المناسبة غير موجودة في المختبر.',
    invalidYear: 'هذه السنة غير متاحة لهذه المناسبة.',
    invalidMonth: 'هذا الشهر غير متاح لهذه المناسبة.',
    tomorrow: 'غدًا', inDays: (n: number) => n === 2 ? 'بعد يومين' : n <= 10 ? `بعد ${n} أيام` : `بعد ${n} يومًا`,
  },
}
const { lang } = useData()
const language = computed<Language>(() => lang.value.startsWith('fa') ? 'fa' : lang.value.startsWith('ar') ? 'ar' : 'en')
const t = computed(() => labels[language.value])
const events = schedule.events as Occasion[]
// Match server HTML during hydration, then use the visitor's local civil date.
const today = ref(schedule.today)
const choice = ref('')
const selectedYear = ref('')
const selectedMonth = ref('')
const notice = ref('')
const revision = ref(0)
const copied = ref(false)
const copyFailed = ref(false)
let copyTimer: number

const picks = computed(() => recommendations(events, today.value))
const event = computed(() => events.find(item => item.id === choice.value) ?? picks.value[0]?.event)
const year = computed(() => selectedYear.value || (event.value ? exampleYear(event.value, today.value) : ''))
const month = computed(() => selectedMonth.value || (event.value ? exampleMonth(event.value, today.value, year.value) : ''))
const date = computed(() => event.value ? previewDate(event.value, year.value, month.value) : undefined)
const code = computed(() => event.value ? exampleCode(event.value, year.value, language.value, month.value) : undefined)
const groups = ['gregorian', 'jalali', 'hijri', 'memorial'] as const
const options = groups.map(group => ({
  group,
  items: events.filter(item => (item.memorial ? 'memorial' : item.calendar) === group),
})).filter(group => group.items.length)
const years = computed(() => {
  if (!event.value || event.value.year) return []
  return event.value.monthly ? Object.keys(event.value.months ?? {}) : Object.keys(event.value.dates)
})
const months = computed(() => event.value?.monthly ? Object.keys(event.value.months?.[year.value] ?? {}) : [])
const nearby = computed(() => picks.value.slice(0, 3))
const description = computed(() => event.value?.description[language.value].split('\n') ?? [])
const badge = computed(() => {
  const pick = picks.value.find(item => item.event.id === event.value?.id)
  if (!event.value) return ''
  if (event.value.memorial) return pick?.days === 0 ? t.value.today + ' · ' + t.value.memorial : t.value.memorial
  if (!pick) return ''
  if (pick.days === 0) return t.value.today
  if (pick.days === 1) return t.value.tomorrow
  return pick.days <= 30 ? t.value.inDays(pick.days) : ''
})

function relative(days: number) {
  if (days === 0) return t.value.today
  if (days === 1) return t.value.tomorrow
  return t.value.inDays(days)
}

function applyQuery(search = location.search) {
  const parsed = parsePlaygroundQuery(search, events)
  notice.value = parsed.invalid ? t.value[parsed.invalid === 'event' ? 'invalidEvent' : parsed.invalid === 'year' ? 'invalidYear' : 'invalidMonth'] : ''
  if (!parsed.event) {
    if (parsed.invalid) choice.value = ''
    return
  }
  choice.value = parsed.event.id
  selectedYear.value = parsed.year ?? ''
  selectedMonth.value = parsed.month ?? ''
}

function writeQuery() {
  if (!event.value) return
  const url = playgroundSearch(location.href, shareState(event.value, year.value, month.value))
  history.replaceState(history.state, '', url)
}

function choose(id: string) {
  choice.value = id
  selectedYear.value = ''
  selectedMonth.value = ''
  notice.value = ''
  revision.value++
  writeQuery()
}

function chooseYear(value: string) {
  selectedYear.value = value
  selectedMonth.value = ''
  notice.value = ''
  revision.value++
  writeQuery()
}

function chooseMonth(value: string) {
  selectedMonth.value = value
  notice.value = ''
  revision.value++
  writeQuery()
}

async function copyLink() {
  if (!event.value) return
  const url = playgroundSearch(location.href, shareState(event.value, year.value, month.value)).href
  try {
    await navigator.clipboard.writeText(url)
    copied.value = true
    copyFailed.value = false
  } catch {
    copied.value = false
    copyFailed.value = true
  }
  window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => { copied.value = false; copyFailed.value = false }, 1800)
}

function onPopState() {
  applyQuery()
  revision.value++
}

onMounted(() => {
  today.value = localDay(new Date())
  applyQuery()
  window.addEventListener('popstate', onPopState)
})
onBeforeUnmount(() => {
  window.removeEventListener('popstate', onPopState)
  window.clearTimeout(copyTimer)
})

watch(language, () => {
  if (notice.value) applyQuery()
})
</script>

<template>
  <section v-if="events.length" class="occasion" :class="{ memorial: event?.memorial }" :aria-label="t.occasion">
    <div v-if="nearby.length" class="nearby">
      <span>{{ t.nearby }}</span>
      <button v-for="item of nearby" :key="item.event.id" type="button" :data-event="item.event.id" @click="choose(item.event.id)">
        {{ item.event.emoji }} {{ item.event.name[language] }}
        <small>{{ relative(item.days) }}</small>
      </button>
    </div>
    <div class="controls">
      <label>
        <span>{{ t.occasion }} <strong v-if="badge">{{ badge }}</strong></span>
        <select :value="event?.id ?? ''" class="event-picker" @change="choose(($event.target as HTMLSelectElement).value)">
          <option v-if="!event" disabled value="">{{ t.occasion }}</option>
          <optgroup v-for="{group, items} of options" :key="group" :label="t[group]">
            <option v-for="item of items" :key="item.id" :value="item.id">
              {{ item.emoji }} {{ item.name[language] }}
            </option>
          </optgroup>
        </select>
      </label>
      <label v-if="event && !event.year">
        <span>{{ t.year }} · {{ t[event.calendar] }}</span>
        <select :value="year" class="year-picker" @change="chooseYear(($event.target as HTMLSelectElement).value)">
          <option v-for="y in years" :key="y" :value="y">
            {{ Number(y).toLocaleString(language, { useGrouping: false }) }}
          </option>
        </select>
      </label>
      <label v-if="event?.monthly">
        <span>{{ t.month }}</span>
        <select :value="month" class="month-picker" @change="chooseMonth(($event.target as HTMLSelectElement).value)">
          <option v-for="m in months" :key="m" :value="m">
            {{ Number(m).toLocaleString(language, { useGrouping: false }) }}
          </option>
        </select>
      </label>
      <button type="button" class="copy-link" :aria-label="copied ? t.copied : copyFailed ? t.copyFailed : t.copy" @click="copyLink">
        {{ copied ? t.copied : copyFailed ? t.copyFailed : t.copy }}
      </button>
    </div>
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
    <div v-if="event && date" aria-live="polite" class="preview">
      <p v-for="(line, index) of description" :key="index">
        <em v-if="event.id === 'january-2026-memorial' && index === 1">{{ line }}</em>
        <template v-else>{{ line }}</template>
      </p>
      <div class="dates">
        <div v-for="calendar in calendarOrder(event.calendar)" :key="calendar" :data-calendar="calendar">
          <div class="calendar-name">
            {{ t[calendar] }}
            <small v-if="calendar === event.calendar">{{ event.year ? t.original : t.source }}</small>
          </div>
          <span v-for="locale in localeOrder(language)" :key="locale" :lang="locale" :dir="locale === 'en' ? 'ltr' : 'rtl'">
            {{ date.formatted[calendar][locale] }}
          </span>
          <span v-if="date.endFormatted" v-for="locale in localeOrder(language)" :key="locale + '-end'" :lang="locale" :dir="locale === 'en' ? 'ltr' : 'rtl'">
            {{ date.endFormatted[calendar][locale] }}
          </span>
        </div>
      </div>
    </div>
  </section>
  <PhpExample :key="revision" :initial="code ?? initial" :data-occasion="event?.id" />
</template>

<style scoped>
.occasion {
  --ink: #0f766e;
  --tint: var(--vp-c-brand-soft);
  margin: 20px 0;
  font-size: 14px;
  line-height: 1.55;
  container-type: inline-size;
}
.dark .occasion { --ink: #70dfce; }
.occasion.memorial { --ink: var(--vp-c-text-2); --tint: var(--vp-c-default-soft); }
.controls, .dates { display: grid; gap: 12px; }
.controls { grid-template-columns: minmax(0, 1fr) 9rem auto; align-items: end; }
.controls:has(.month-picker) { grid-template-columns: minmax(0, 1fr) 7rem 6rem auto; }
.controls label:only-of-type { grid-column: auto; }
label { display: grid; min-width: 0; gap: 6px; font-weight: 600; }
label span, .calendar-name, .nearby { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
label span { color: var(--vp-c-text-2); font-size: 13px; min-height: 22px; }
strong, small { color: var(--ink); background: var(--tint); padding: 1px 7px; border-radius: 5px; font-size: 12px; }
select {
  appearance: auto;
  width: 100%;
  min-width: 0;
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-bg);
  border-radius: 8px;
  padding: 8px 10px;
  height: 44px;
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-base);
  font-size: 16px;
  font-weight: 600;
  font-feature-settings: inherit;
  text-overflow: ellipsis;
  cursor: pointer;
}
select option, select optgroup {
  font-family: var(--vp-font-family-base);
  font-weight: 400;
}
select:focus-visible, button:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.nearby { margin-bottom: 12px; font-size: 13px; color: var(--vp-c-text-2); }
button { padding: 4px 10px; border-radius: 7px; background: var(--vp-c-bg-soft); color: var(--vp-c-text-1); }
button:hover, .copy-link { background: var(--tint); color: var(--ink); }
.copy-link { height: 44px; white-space: nowrap; font: inherit; font-size: 13px; font-weight: 600; }
.notice { margin: 10px 0 0; color: var(--vp-c-text-2); }
.preview p { margin: 14px 0; line-height: 1.6; }
.preview p + p { margin-top: -6px; }
.dates { margin-top: 16px; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0; border: 1px solid var(--vp-c-divider); border-radius: 10px; }
.dates > div { padding: 12px 16px; }
.dates > div + div { border-inline-start: 1px solid var(--vp-c-divider); }
.calendar-name { font-weight: 600; color: var(--ink); min-height: 23px; margin-bottom: 4px; }
.dates span { font-feature-settings: normal; display: block; text-align: match-parent; }
.dates span[dir=rtl] { font-family: Vazirmatn, sans-serif; }
.dates span + span { color: var(--vp-c-text-2); margin-top: 3px; }
@container (max-width: 670px) {
  .dates { grid-template-columns: 1fr; }
  .dates > div { padding: 9px 12px; display: flex; flex-wrap: wrap; align-items: center; gap: 2px 12px; }
  .dates > div + div { border: 0; border-top: 1px solid var(--vp-c-divider); }
  .calendar-name { margin: 0; min-width: 125px; }
  .dates span + span { margin: 0; }
}
@container (max-width: 480px) {
  .controls, .controls:has(.month-picker) { grid-template-columns: minmax(0, 1fr) 6rem; gap: 8px; }
  .copy-link { grid-column: 1 / -1; }
  .dates span { width: 100%; }
  .nearby { gap: 5px; }
  button { padding: 5px 7px; }
}
</style>
