import { defineAsyncComponent } from 'vue'
import DefaultTheme from 'vitepress/theme'
import PhpExample from '../playground/PhpExample.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('PhpExample', PhpExample)
    app.component('OccasionExample', defineAsyncComponent(() => import('../playground/OccasionExample.vue')))
  },
} satisfies import('vitepress').Theme
