<script setup lang="ts">
useSeoMeta({ title: 'Gizlilik politikası', description: 'DYSNKLON gizlilik ve çerez politikası.' })
</script>

<template>
  <StaticPage title="Gizlilik politikası" lead="Kişisel verilerinizin bu projede nasıl işlendiğine dair özet." :crumbs="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Gizlilik politikası' }]">
    <h2>Toplanan veriler</h2>
    <p>Üye olduğunuzda ad soyad, e-posta adresi ve isteğe bağlı telefon numaranız; sipariş verdiğinizde teslimat adresiniz ve sipariş içeriğiniz saklanır. Ödeme bilgisi (kart numarası, son kullanma tarihi, CVV) hiçbir aşamada istenmez ve saklanmaz.</p>
    <h2>Verilerin saklanması</h2>
    <p>Firebase yapılandırıldığında veriler Google Cloud Firestore'da tutulur. Güvenlik kuralları, her kullanıcının yalnızca kendi sepetine, siparişlerine, adreslerine ve favorilerine erişebilmesini sağlar. Firebase yapılandırılmadığında (demo modu) veriler yalnızca tarayıcınızın yerel depolamasında kalır.</p>
    <h2>Haklarınız</h2>
    <ul>
      <li>Profil sayfasından bilgilerinizi güncelleyebilirsiniz.</li>
      <li>Adreslerinizi istediğiniz zaman silebilirsiniz.</li>
      <li>Pazarlama izninizi profilinizden geri çekebilirsiniz.</li>
    </ul>
    <h2 id="cerezler">Çerez politikası</h2>
    <p>Bu proje reklam veya analiz çerezi kullanmaz. Oturum ve sepet bilgileri yalnızca sitenin çalışması için tarayıcı depolamasında tutulur.</p>
  </StaticPage>
</template>
