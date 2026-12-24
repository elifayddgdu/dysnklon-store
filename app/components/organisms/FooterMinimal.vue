<script setup lang="ts">
import { legalNav } from '~/utils/navigation'
</script>

<template>
  <footer class="footer-min">
    <div class="container">
      <div class="footer-min__row">
        <ul class="footer-min__legal" aria-label="Yasal bağlantılar">
          <li v-for="l in legalNav" :key="l.label">
            <NuxtLink :to="l.to">{{ l.label }}</NuxtLink>
          </li>
        </ul>
        <NuxtLink to="/contact" class="footer-min__contact">
          <BaseIcon name="phone" :size="18" />
          <span>İletişime geçin</span>
        </NuxtLink>
      </div>
      <div class="footer-min__bottom">
        <p>DYSNKLON Ev Teknolojileri</p>
        <p>© DYSNKLON {{ new Date().getFullYear() }}</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer-min { background: var(--c-black); color: var(--c-text-on-dark-muted); padding: 28px 0 32px; font-size: 12px; }
.footer-min__row,
.footer-min__bottom { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
.footer-min__row { padding-bottom: 20px; border-bottom: 1px solid #4d4d4d; }
.footer-min__bottom { padding-top: 20px; }
.footer-min__legal { display: flex; flex-wrap: wrap; list-style: none; }
.footer-min__legal li:not(:last-child)::after { content: '|'; margin: 0 8px; }
.footer-min a { color: var(--c-text-on-dark-muted); text-decoration: none; }
.footer-min a:hover { color: var(--c-white); text-decoration: underline; }
.footer-min__contact { display: inline-flex; align-items: center; gap: 8px; color: var(--c-white) !important; font-size: var(--fs-small); }
</style>
