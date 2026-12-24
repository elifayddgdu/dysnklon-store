<!-- Hesap sayfaları: tam header + yan menü + içerik -->
<template>
  <div class="layout-account">
    <a href="#maincontent" class="skip-link">Ana içeriğe geç</a>
    <AppHeader />
    <div class="layout-account__body">
      <div class="container layout-account__grid">
        <AccountSidebar />
        <main id="maincontent" class="layout-account__main" tabindex="-1"><slot /></main>
      </div>
    </div>
    <AppFooter />
    <GlobalOverlays />
  </div>
</template>

<style scoped>
.layout-account { display: flex; flex-direction: column; min-height: 100vh; }
.layout-account__body { flex: 1; background: var(--c-bg-soft); padding-block: 48px 72px; }
.layout-account__grid { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 48px; }
.layout-account__main { outline: none; min-width: 0; }
@media (max-width: 1023px) {
  .layout-account__grid { grid-template-columns: 1fr; gap: 28px; }
}
</style>
