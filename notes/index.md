---
outline: false
aside: false
prev: false
next: false
---

<script setup>
import { useData } from 'vitepress'

const { theme } = useData()
const chapters = theme.value.chapters
const ready = chapters.filter((c) => c.ready).length
</script>

# AI Engineering Notes

Personal revision notes on *AI Engineering* by Chip Huyen, one page per chapter. They record my own understanding of the key ideas, trade-offs and lessons. They are not a summary of the book.

## Chapters

<p class="progress">{{ ready }} of {{ chapters.length }} chapters written</p>

<ol class="chapter-list">
  <li v-for="c in chapters" :key="c.slug">
    <a :href="`/chapters/${c.slug}`">
      <span class="chapter-number">{{ String(c.number).padStart(2, '0') }}</span>
      <span>{{ c.title }}</span>
      <span v-if="!c.ready" class="soon">Coming soon</span>
    </a>
  </li>
</ol>
