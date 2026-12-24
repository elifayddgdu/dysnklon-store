<script setup lang="ts">
import { footerColumns, legalNav } from '~/utils/navigation'
</script>

<template>
  <footer class="app-footer">
    <div class="container">
      <!-- Masaüstü: 4 kolon -->
      <div class="app-footer__cols">
        <nav v-for="col in footerColumns" :key="col.heading" class="app-footer__col" :aria-label="col.heading">
          <h2 class="app-footer__heading">{{ col.heading }}</h2>
          <ul class="app-footer__links">
            <li v-for="l in col.links" :key="l.label">
              <NuxtLink :to="l.to" class="app-footer__link">{{ l.label }}</NuxtLink>
            </li>
          </ul>
        </nav>
      </div>

      <!-- Mobil: akordeon -->
      <div class="app-footer__accordion">
        <AccordionItem
          v-for="col in footerColumns"
          :key="col.heading"
          :title="col.heading"
          tone="dark"
          :heading-level="2"
          size="lg"
        >
          <ul class="app-footer__links">
            <li v-for="l in col.links" :key="l.label">
              <NuxtLink :to="l.to" class="app-footer__link">{{ l.label }}</NuxtLink>
            </li>
          </ul>
        </AccordionItem>
      </div>

      <div class="app-footer__legal">
        <ul class="app-footer__legal-list" aria-label="Yasal bağlantılar">
          <li v-for="l in legalNav" :key="l.label">
            <NuxtLink :to="l.to" class="app-footer__legal-link">{{ l.label }}</NuxtLink>
          </li>
        </ul>
        <div class="app-footer__region-wrap">
          <p class="app-footer__region">
            <svg class="app-footer__flag" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <circle cx="10" cy="10" r="10" fill="#e30a17" />
              <circle cx="8" cy="10" r="4.6" fill="#fff" />
              <circle cx="9.3" cy="10" r="3.7" fill="#e30a17" />
              <path d="M11.6 10l3.6-1.2-2.2 3.1V8.1l2.2 3.1z" fill="#fff" />
            </svg>
            <span>Türkiye</span>
          </p>
          <NuxtLink to="/contact" class="app-footer__locale">
            Dil ve bölge tercihinizi değiştirin
            <span class="app-footer__chevron" aria-hidden="true">›</span>
          </NuxtLink>
        </div>
      </div>

      <div class="app-footer__bottom">
        <p class="app-footer__address">
          Dysnklon Türkiye Ltd., İçerenköy Mah. Umut Sk. Quick Tower Plaza No:10-12 K.9, 34752 Ataşehir/İstanbul<br>
          MERSİS: 0000000000000000
        </p>
        <p class="app-footer__copy">© Dysnklon {{ new Date().getFullYear() }}</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  background: #000;
  color: #b3b3b3;
  padding: 32px 0 24px;
}
.app-footer > .container {
  max-width: calc(1060px + 48px);
}
.app-footer__cols {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  padding-bottom: 38px;
}
.app-footer__heading {
  margin-bottom: 14px;
  font-size: 12px;
  line-height: 1.4;
  font-weight: 500;
  color: #fff;
}
.app-footer__links {
  display: grid;
  gap: 11px;
  list-style: none;
}
.app-footer__link {
  color: #a6a6a6;
  font-size: 12px;
  line-height: 1.45;
  font-weight: 300;
  text-decoration: none;
}
.app-footer__link:hover {
  color: #fff;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.app-footer__accordion { display: none; }
.app-footer__legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 80px;
  padding: 16px 0;
  border-top: 1px solid #4d4d4d;
}
.app-footer__legal-list {
  display: flex;
  flex-wrap: wrap;
  list-style: none;
  font-size: 10px;
  line-height: 1.6;
}
.app-footer__legal-list li:not(:last-child)::after {
  content: '|';
  margin: 0 7px;
  color: #888;
}
.app-footer__legal-link {
  color: #a6a6a6;
  text-decoration: none;
}
.app-footer__legal-link:hover { color: #fff; text-decoration: underline; }
.app-footer__region-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 16px;
  min-width: 190px;
}
.app-footer__region {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: #fff;
  font-size: 11px;
  line-height: 1.4;
}
.app-footer__flag { width: 17px; height: 17px; }
.app-footer__region span { text-decoration: underline; text-underline-offset: 3px; }
.app-footer__locale {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  color: #fff;
  font-size: 11px;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.app-footer__chevron {
  font-size: 23px;
  line-height: 12px;
  text-decoration: none;
}
.app-footer__bottom {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding-top: 14px;
  border-top: 1px solid #4d4d4d;
  font-size: 10px;
  line-height: 1.7;
  color: #999;
}
.app-footer__copy { white-space: nowrap; }
@media (max-width: 767px) {
  .app-footer { padding-top: 8px; }
  .app-footer > .container { max-width: none; }
  .app-footer__cols { display: none; }
  .app-footer__accordion { display: block; margin-bottom: 32px; }
  .app-footer__accordion .app-footer__links { gap: 18px; padding-left: 4px; }
  .app-footer__legal {
    border-top: 0;
    flex-direction: column;
    align-items: flex-start;
    padding-top: 0;
  }
  .app-footer__region-wrap { align-items: flex-start; width: 100%; }
  .app-footer__bottom { flex-direction: column; gap: 8px; }
}
</style>
