<script setup lang="ts">
import { computed } from 'vue'

/** "**kalın** metin" biçimini v-html kullanmadan güvenle render eder. */
const props = defineProps<{ text: string }>()
const parts = computed(() => props.text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((p) => ({ bold: p.startsWith('**'), text: p.replace(/\*\*/g, '') })))
</script>

<template>
  <span><template v-for="(p, i) in parts" :key="i"><strong v-if="p.bold">{{ p.text }}</strong><template v-else>{{ p.text }}</template></template></span>
</template>
