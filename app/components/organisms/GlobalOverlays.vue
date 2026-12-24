<!-- Tüm layout'larda ortak katmanlar: arama, mini sepet, giriş, hızlı bakış, onay ve bildirimler -->
<template>
  <SearchOverlay />
  <ClientOnly>
    <MiniCart />
    <LoginModal />
    <QuickViewModal />
    <ConfirmDialog />
  </ClientOnly>
  <ToastContainer />
</template>
