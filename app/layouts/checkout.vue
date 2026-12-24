<!-- Ödeme: ana menü yok, yalnızca logo + "Güvenli alışveriş" (referans) -->
<template>
  <div class="layout-checkout">
    <a href="#maincontent" class="skip-link">Ana içeriğe geç</a>
    <CheckoutHeader />
    <main id="maincontent" class="layout-checkout__main" tabindex="-1">
      <slot />
    </main>
    <FooterMinimal />
    <ClientOnly><ConfirmDialog /></ClientOnly>
    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-checkout { display: flex; flex-direction: column; min-height: 100vh; }
.layout-checkout__main { flex: 1; outline: none; background: var(--c-bg-soft); }
</style>
