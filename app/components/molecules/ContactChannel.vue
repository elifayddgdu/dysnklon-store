<script setup lang="ts">
import type { IconName } from '~/utils/icons'

withDefaults(defineProps<{ icon: IconName; label: string; href: string; tone?: 'dark' | 'light' }>(), { tone: 'dark' })
</script>

<template>
  <a :href="href" class="contact-channel" :class="`contact-channel--${tone}`">
    <BaseIcon :name="icon" :size="52" :stroke-width="1.4" class="contact-channel__icon" />
    <span class="contact-channel__label">{{ label }}</span>
  </a>
</template>

<style scoped>
.contact-channel {
  display: inline-flex;
  align-items: center;
  gap: 22px;
  text-decoration: none;
  font-size: 1.1875rem;
  line-height: 1.4;
}
.contact-channel--dark { color: var(--c-white); }
.contact-channel--light { color: var(--c-text-strong); }
.contact-channel__label { white-space: nowrap; }
.contact-channel:hover .contact-channel__label { text-decoration: underline; text-underline-offset: 4px; }
</style>
