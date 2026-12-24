<template>
  <header class="checkout-header">
    <div class="container checkout-header__inner">
      <NuxtLink to="/" aria-label="DYSNKLON ana sayfa"><BaseLogo :height="26" /></NuxtLink>
      <p class="checkout-header__secure">
        <BaseIcon name="lock" :size="18" />
        Güvenli alışveriş
      </p>
    </div>
  </header>
</template>

<style scoped>
.checkout-header { background: var(--c-black); color: var(--c-white); }
.checkout-header__inner { display: flex; align-items: center; justify-content: space-between; height: 58px; }
.checkout-header__secure { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-small); }
</style>
