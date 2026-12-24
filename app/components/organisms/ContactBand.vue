<script setup lang="ts">
import { contactChannels } from '~/utils/navigation'
</script>

<template>
  <section class="contact-band" aria-labelledby="contact-band-title">
    <div class="container contact-band__inner">
      <h2 id="contact-band-title" class="contact-band__title">Bize ulaşmak çok kolay.</h2>
      <ul class="contact-band__list">
        <li v-for="c in contactChannels" :key="c.label">
          <ContactChannel :icon="c.icon" :label="c.label" :href="c.href" />
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.contact-band { background: var(--c-mega); color: var(--c-white); padding-block: 54px 70px; }
.contact-band__inner { display: grid; grid-template-columns: 518px minmax(0, 1fr); align-items: center; gap: 32px; }
.contact-band__title { font-size: 2.25rem; font-weight: var(--fw-light); line-height: 1.2; color: var(--c-white); }
.contact-band__list { display: flex; flex-wrap: wrap; gap: 24px 46px; list-style: none; }
@media (max-width: 1023px) {
  .contact-band__inner { grid-template-columns: 1fr; }
}
</style>
