---
title: Redirect
description: Old /en/ URL — English docs now live at the site root.
navbar: false
sidebar: false
editLink: false
pageClass: boron-root-redirect
head:
  - - meta
    - http-equiv: refresh
      content: 0;url=../
  - - link
    - rel: canonical
      href: ../
---

<script setup>
import { onMounted } from 'vue'
import { inBrowser, withBase } from 'vitepress'

onMounted(() => {
  if (inBrowser) {
    const hash = window.location.hash || ''
    window.location.replace(withBase(`/${hash}`))
  }
})
</script>

<p>Redirecting to the <a href="../">English documentation</a>…</p>
