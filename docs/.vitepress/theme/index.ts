import DefaultTheme from 'vitepress/theme'
import PhpExample from '../playground/PhpExample.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('PhpExample', PhpExample)
  },
} satisfies import('vitepress').Theme
