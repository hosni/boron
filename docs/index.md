---
title: Boron
description: Multi-calendar Carbon for Laravel and PHP. Redirecting to the English docs.
navbar: false
sidebar: false
editLink: false
pageClass: boron-root-redirect
head:
  - - meta
    - http-equiv: refresh
      content: 0;url=./en/
  - - link
    - rel: canonical
      href: ./en/
---

<script setup>
import { onMounted } from 'vue'
import { inBrowser, withBase } from 'vitepress'

onMounted(() => {
  if (inBrowser) {
    const hash = window.location.hash || ''
    window.location.replace(withBase(`/en/${hash}`))
  }
})
</script>

<p>Redirecting to the <a href="./en/">English documentation</a>…</p>
