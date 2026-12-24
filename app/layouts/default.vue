<template>
  <div class="layout-default">
    <a href="#maincontent" class="skip-link">Gezinmeyi atla</a>
    <AppHeader />
    <main id="maincontent" class="layout-default__main" tabindex="-1">
      <slot />
    </main>
    <AppFooter />
    <GlobalOverlays />
  </div>
</template>

<style scoped>
.layout-default { display: flex; flex-direction: column; min-height: 100vh; }
.layout-default__main { flex: 1; outline: none; }
</style>
