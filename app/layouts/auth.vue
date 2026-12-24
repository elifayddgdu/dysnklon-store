<!-- Giriş / kayıt / şifre sıfırlama: sade header + ortalanmış kart -->
<template>
  <div class="layout-auth">
    <a href="#maincontent" class="skip-link">Ana içeriğe geç</a>
    <CheckoutHeader />
    <main id="maincontent" class="layout-auth__main" tabindex="-1">
      <div class="layout-auth__card"><slot /></div>
    </main>
    <FooterMinimal />
    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-auth { display: flex; flex-direction: column; min-height: 100vh; background: var(--c-bg-soft); }
.layout-auth__main { flex: 1; display: grid; place-items: start center; padding: 56px var(--gutter); outline: none; }
.layout-auth__card { width: 100%; max-width: 520px; padding: 40px; background: var(--c-white); border: 1px solid var(--c-border); }
@media (max-width: 599px) {
  .layout-auth__main { padding: 24px 0 0; }
  .layout-auth__card { padding: 28px var(--gutter); border-inline: 0; }
}
</style>
