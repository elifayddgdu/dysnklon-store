<!-- Sepet gibi sayfalarda: tam header + sadeleştirilmiş footer (referanstaki sepet sayfası) -->
<template>
  <div class="layout-minimal">
    <a href="#maincontent" class="skip-link">Gezinmeyi atla</a>
    <AppHeader />
    <main id="maincontent" class="layout-minimal__main" tabindex="-1">
      <slot />
    </main>
    <FooterMinimal />
    <GlobalOverlays />
  </div>
</template>

<style scoped>
.layout-minimal { display: flex; flex-direction: column; min-height: 100vh; }
.layout-minimal__main { flex: 1; outline: none; background: var(--c-bg-soft); }
</style>
