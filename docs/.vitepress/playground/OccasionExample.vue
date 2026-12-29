<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import PhpExample from './PhpExample.vue'
import schedule from './generated/occasions.json'
import {
  calendarOrder, exampleCode, exampleYear, localeOrder, localDay, recommendations,
  type Language, type Occasion,
} from './occasions'

defineProps<{ initial: string }>()
const labels = {
  en: {
    occasion: 'Occasion', year: 'Year', today: 'Today', daily: 'Daily example', upcoming: 'Next 7 days',
    gregorian: 'Gregorian', jalali: 'Jalali', hijri: 'Hijri', source: 'Source', memorial: 'Remembrance',
    more: 'Try another', also: 'Also today', back: 'Daily pick', original: 'Original date',
  },
  fa: {
    occasion: 'مناسبت', year: 'سال', today: 'امروز', daily: 'مثال روز', upcoming: 'هفت روز آینده',
    gregorian: 'میلادی', jalali: 'خورشیدی', hijri: 'قمری', source: 'مبدأ', memorial: 'یادبود',
    more: 'مثال‌های دیگر', also: 'همین امروز', back: 'پیشنهاد روز', original: 'تاریخ رویداد',
  },
  ar: {
    occasion: 'المناسبة', year: 'السنة', today: 'اليوم', daily: 'مثال اليوم', upcoming: 'الأيام السبعة المقبلة',
    gregorian: 'الميلادي', jalali: 'الجلالي', hijri: 'الهجري', source: 'الأصل', memorial: 'ذكرى',
    more: 'أمثلة أخرى', also: 'اليوم أيضًا', back: 'اختيار اليوم', original: 'تاريخ الحدث',
  },
}
const { lang } = useData()
const language = computed<Language>(() => lang.value.startsWith('fa') ? 'fa' : lang.value.startsWith('ar') ? 'ar' : 'en')
const t = computed(() => labels[language.value])
const events = schedule.events as Occasion[]
// Match server HTML during hydration, then use the visitor's local civil date.
const today = ref(schedule.today)
onMounted(() => { today.value = localDay(new Date()) })
const picks = computed(() => recommendations(events, today.value))
const choice = ref('')
const selectedYear = ref('')
const event = computed(() => events.find(item => item.id === choice.value) ?? picks.value[0]?.event)
const year = computed(() => selectedYear.value || (event.value ? exampleYear(event.value, today.value) : ''))
const date = computed(() => event.value?.dates[year.value])
const code = computed(() => event.value ? exampleCode(event.value, year.value, language.value) : undefined)
const groups = ['gregorian', 'jalali', 'hijri', 'memorial'] as const
const options = groups.map(group => ({
  group,
  items: events.filter(item => (item.memorial ? 'memorial' : item.calendar) === group),
})).filter(group => group.items.length)
const shortcuts = computed(() => {
  const related = picks.value.map(item => item.event)
  const featured = event.value?.memorial ? [] : events.filter(item => item.featured)
  return [...new Set([...related, ...featured])].filter(item => item.id !== event.value?.id)
})
const badge = computed(() => {
  const pick = picks.value.find(item => item.event.id === event.value?.id)
  if (!event.value) return ''
  if (event.value.memorial) return pick ? t.value.today + ' · ' + t.value.memorial : t.value.memorial
  if (!pick || year.value !== exampleYear(event.value, today.value)) return ''
  if (pick.days === 0) return t.value.today
  return pick.days <= 7 ? t.value.upcoming : t.value.daily
})
function choose(id = '') {
  choice.value = id
  selectedYear.value = ''
}
</script>

<template>
  <section v-if="events.length" class="occasion" :class="{ memorial: event?.memorial }" :aria-label="t.occasion">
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
        <select :value="year" class="year-picker" @change="selectedYear = ($event.target as HTMLSelectElement).value">
          <option v-for="y in Object.keys(event.dates)" :key="y" :value="y">
            {{ Number(y).toLocaleString(language, { useGrouping: false }) }}
          </option>
        </select>
      </label>
    </div>
    <div v-if="event && (shortcuts.length || selectedYear || (choice && !picks.length))" class="choices">
      <span>{{ picks.length > 1 && picks[0].days === 0 && event.memorial && !choice ? t.also : t.more }}</span>
      <button v-if="selectedYear || (choice && !picks.length)" type="button" class="daily" @click="choose()">{{ t.back }}</button>
      <button v-for="item of shortcuts" :key="item.id" type="button" :data-event="item.id" @click="choose(item.id)">
        {{ item.emoji }} {{ item.name[language] }}
      </button>
    </div>
    <div v-if="event && date" aria-live="polite" class="preview">
      <p v-if="event.description">{{ event.description[language] }}</p>
      <div class="dates">
        <div v-for="calendar in calendarOrder(event.calendar)" :key="calendar" :data-calendar="calendar">
          <div class="calendar-name">
            {{ t[calendar] }}
            <small v-if="calendar === event.calendar">{{ event.year ? t.original : t.source }}</small>
          </div>
          <span v-for="locale in localeOrder(language)" :key="locale" :lang="locale" :dir="locale === 'en' ? 'ltr' : 'rtl'">
            {{ date.formatted[calendar][locale] }}
          </span>
        </div>
      </div>
    </div>
  </section>
  <PhpExample :initial="code ?? initial" :data-occasion="event?.id" />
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
.controls { grid-template-columns: minmax(0, 1fr) 9rem; }
.controls label:only-child { grid-column: 1 / -1; }
label { display: grid; min-width: 0; gap: 6px; font-weight: 600; }
label span, .calendar-name, .choices { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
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
  font: inherit;
  font-size: 16px;
  text-overflow: ellipsis;
  cursor: pointer;
}
select:focus-visible, button:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.choices { margin-top: 12px; font-size: 13px; color: var(--vp-c-text-2); }
button { padding: 4px 10px; border-radius: 7px; background: var(--vp-c-bg-soft); color: var(--vp-c-text-1); }
button:hover, .daily { background: var(--tint); color: var(--ink); }
.preview p { margin: 14px 0; line-height: 1.6; }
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
  .controls { grid-template-columns: minmax(0, 1fr) 6rem; gap: 8px; }
  .dates span { width: 100%; }
  .choices { gap: 5px; }
  button { padding: 5px 7px; }
}
</style>
