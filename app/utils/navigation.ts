import type { FooterColumn, NavItem, NavLink, UspDef } from '~/types/ui'

/**
 * Site navigasyonu. Yapı referanstaki ana menüyü izler (8 öğe, 2 sütunlu mega menü: "Keşfet" / "Daha fazlası").
 * Kategori slug'ları Express API'deki categories.json ile aynıdır.
 */
export const mainNav: NavItem[] = [
  {
    id: 'deals',
    label: 'Yıl Sonu Fırsatları',
    to: '/campaigns',
    columns: [
      {
        heading: 'Keşfet',
        links: [
          { label: 'Süpürge fırsatları', to: '/campaign/supurge-firsatlari' },
          { label: 'Saç bakımı fırsatları', to: '/campaign/sac-bakimi-firsatlari' },
          { label: 'Hava temizleyici fırsatları', to: '/campaign/hava-kalitesi-firsatlari' },
          { label: 'Birlikte al fırsatları', to: '/campaign/birlikte-al' },
        ],
      },
    ],
  },
  {
    id: 'floorcare',
    label: 'Süpürge & Islak zemin temizleyici',
    to: '/category/supurge',
    columns: [
      {
        heading: 'Keşfet',
        links: [
          { label: 'Kablosuz süpürge', to: '/category/supurge/kablosuz-supurge' },
          { label: 'Islak kuru kablosuz süpürge', to: '/category/supurge/islak-kuru-supurge' },
          { label: 'Robot süpürge', to: '/category/supurge/robot-supurge' },
          { label: 'Islak zemin temizleyiciler', to: '/category/supurge/islak-zemin-temizleyici' },
          { label: 'Kablolu süpürge', to: '/category/supurge/kablolu-supurge' },
          { label: 'Kablosuz el süpürgesi', to: '/category/supurge/el-supurgesi' },
          { label: 'Aksesuarlar', to: '/category/aksesuar/supurge-aksesuarlari' },
          { label: 'Yedek batarya', to: '/category/aksesuar/supurge-aksesuarlari?tags=tur:guc' },
        ],
      },
      {
        heading: 'Daha fazlası',
        links: [
          { label: 'Model seçin', to: '/category/supurge' },
          { label: 'Evcil hayvan bilimi', to: '/products?category=supurge&tags=kullanim:evcil' },
          { label: "Size en uygun Dysnklon'ı bulun", to: '/products?category=supurge' },
          { label: 'Sert zemin temizleme solüsyonu', to: '/products?category=supurge&tags=kullanim:sert-zemin' },
          { label: 'En yeni teknolojiler', to: '/products?category=supurge&tags=teknoloji:toz-algilama' },
          { label: 'Süpürge ve ıslak zemin temizleyici fırsatları', to: '/campaign/supurge-firsatlari' },
        ],
      },
    ],
  },
  {
    id: 'haircare',
    label: 'Saç bakımı',
    to: '/category/sac-bakimi',
    columns: [
      {
        heading: 'Keşfet',
        links: [
          { label: 'Saç şekillendiriciler', to: '/category/sac-bakimi/sac-sekillendirme' },
          { label: 'Saç şekillendirme fırçası', to: '/category/sac-bakimi/sac-sekillendirme-fircasi' },
          { label: 'Saç şekillendirme fırçaları', to: '/category/aksesuar/sac-bakim-aksesuarlari#sekillendirme-fircalari' },
          { label: 'Saç düzleştiriciler', to: '/category/sac-bakimi/sac-duzlestirici' },
          { label: 'Saç kurutma makineleri', to: '/category/sac-bakimi/sac-kurutma' },
          { label: 'Saç bakım ve şekillendirme ürünleri', to: '/category/sac-bakimi/sac-bakim-urunleri' },
          { label: 'Aksesuarlar', to: '/category/aksesuar/sac-bakim-aksesuarlari' },
          { label: 'Şekillendirme rehberi', to: '/faq#sac-bakimi' },
        ],
      },
      {
        heading: 'Daha fazlası',
        links: [
          { label: 'Model seçin', to: '/category/sac-bakimi' },
          { label: 'Saç bilimi', to: '/products?category=sac-bakimi&tags=teknoloji:akilli-isi' },
          { label: 'Hediye fikirleri', to: '/brand/hediye-koleksiyonu' },
          { label: 'Saç bakım ve aksesuar hediye fikirleri', to: '/products?category=sac-bakimi&tags=koleksiyon:hediye' },
          { label: 'En yeni teknolojiler', to: '/products?category=sac-bakimi&tags=teknoloji:manyetik' },
          { label: 'Seyahat', to: '/products?category=aksesuar&tags=ozellik:seyahat' },
          { label: 'Saç bakımı fırsatları', to: '/campaign/sac-bakimi-firsatlari' },
        ],
      },
    ],
  },
  {
    id: 'oralcare',
    label: 'Ağız bakımı',
    to: '/category/agiz-bakimi',
    columns: [
      {
        heading: 'Keşfet',
        links: [
          { label: 'Dysnklon elektrikli diş fırçası', to: '/category/agiz-bakimi' },
          { label: 'Fırça başlıkları', to: '/category/agiz-bakimi/yedek-baslik' },
          { label: 'Aksesuarlar', to: '/products?category=agiz-bakimi' },
          { label: 'Diş macunu ve ağız bakım suyu', to: '/category/agiz-bakimi/dis-macunu-agiz-suyu' },
        ],
      },
      {
        heading: 'Daha fazlası',
        links: [
          { label: 'Model seçin', to: '/products?category=agiz-bakimi&sort=popular' },
          { label: 'Dental Hub', to: '/faq' },
        ],
      },
    ],
  },
  {
    id: 'air',
    label: 'Hava temizleyici & Fan',
    to: '/category/hava-kalitesi',
    columns: [
      {
        heading: 'Keşfet',
        links: [
          { label: 'Hava temizleyiciler', to: '/category/hava-kalitesi/hava-temizleyici' },
          { label: 'Nemlendirme özellikli hava temizleyiciler', to: '/category/hava-kalitesi/nemlendirici' },
          { label: 'Fanlar', to: '/products?category=hava-kalitesi' },
          { label: 'Taşınabilir fanlar', to: '/category/hava-kalitesi/tasinabilir-fan' },
          { label: 'Aksesuarlar', to: '/category/aksesuar/filtreler' },
        ],
      },
      {
        heading: 'Daha fazlası',
        links: [
          { label: 'Tüm ısıtıcı özellikli hava temizleyiciler', to: '/category/hava-kalitesi/isitici-hava-temizleyici' },
          { label: 'Model seçin', to: '/category/hava-kalitesi' },
          { label: "Size uygun Dysnklon'ı bulun", to: '/products?category=hava-kalitesi&sort=popular' },
          { label: 'Alerji', to: '/products?category=hava-kalitesi&tags=teknoloji:hepa' },
          { label: 'İç mekan hava kalitesi', to: '/faq#hava-temizleyici' },
          { label: 'En yeni teknolojiler', to: '/products?category=hava-kalitesi&tags=teknoloji:formaldehit' },
          { label: 'Hava temizleyici fırsatları', to: '/campaign/hava-kalitesi-firsatlari' },
        ],
      },
    ],
  },
  {
    id: 'lighting',
    label: 'Aydınlatma',
    to: '/category/aydinlatma',
    columns: [
      {
        heading: 'Keşfet',
        links: [
          { label: 'Dysnklon Solarcycle Morph™', to: '/category/aydinlatma/masa-lambasi' },
        ],
      },
      {
        heading: 'Daha fazlası',
        links: [
          { label: 'Model seçin', to: '/category/aydinlatma' },
        ],
      },
    ],
  },
  { id: 'gifts', label: 'Hediye fikirleri', to: '/brand/hediye-koleksiyonu' },
  {
    id: 'support',
    label: 'Destek',
    to: '/support',
    columns: [
      {
        heading: 'Keşfet',
        links: [
          { label: 'Kullanım kılavuzu', to: '/support' },
          { label: 'Siparişinizi Takip Edin', to: '/order-tracking' },
          { label: 'İadenizi Organize Edin', to: '/returns' },
          { label: 'Yedek parça ve aksesuar', to: '/category/aksesuar' },
          { label: 'MyDYSNKLON Care Bakım Programı', to: '/warranty' },
          { label: 'Bizimle iletişime geçin', to: '/contact' },
          { label: 'Satış noktaları', to: '/contact' },
          { label: 'Servis noktaları', to: '/contact' },
          { label: 'Teslimat ve iade koşulları', to: '/returns' },
          { label: 'Ürün kayıt ve garanti işlemleri', to: '/warranty' },
          { label: 'Garanti koşulları', to: '/warranty' },
          { label: 'Sıkça sorulan sorular', to: '/faq' },
          { label: 'Ürün güvenlik bilgileri', to: '/support' },
        ],
      },
      {
        heading: 'Daha fazlası',
        links: [
          { label: 'Sorun giderme', to: '/faq#servis' },
          { label: 'Orijinal olmayan ürünler', to: '/support' },
        ],
      },
    ],
  },
]

export const utilityNav: NavLink[] = [
  { label: 'DYSNKLON Store', to: '/contact' },
  { label: 'Profesyonel işletmeler', to: '/about' },
  { label: 'MyDYSNKLON Care', to: '/warranty' },
  { label: 'Bizimle iletişime geçin', to: '/contact' },
  { label: 'Newsroom', to: '/campaigns' },
]

export const footerColumns: FooterColumn[] = [
  {
    heading: 'Ürünler',
    links: [
      { label: 'Süpürge & ıslak zemin temizleyici', to: '/category/supurge' },
      { label: 'Saç bakımı', to: '/category/sac-bakimi' },
      { label: 'Ağız bakımı', to: '/category/agiz-bakimi' },
      { label: 'Hava temizleyici & fan', to: '/category/hava-kalitesi' },
      { label: 'Aydınlatma', to: '/category/aydinlatma' },
    ],
  },
  {
    heading: 'Profesyonel işletmeler',
    links: [
      { label: 'İşletmeniz için Dysnklon teknolojisi', to: '/about' },
      { label: 'Ofisler için Dysnklon', to: '/about' },
      { label: 'El kurutma makineleri', to: '/category/aksesuar' },
      { label: 'Hava temizleme', to: '/category/hava-kalitesi' },
      { label: 'Saç bakımı', to: '/category/sac-bakimi' },
      { label: 'Teknik dokümanlar', to: '/support' },
    ],
  },
  {
    heading: 'Destek',
    links: [
      { label: 'Bizimle iletişime geçin', to: '/contact' },
      { label: 'Makineniz için destek', to: '/support' },
      { label: 'Yedek parça ve aksesuar', to: '/category/aksesuar' },
      { label: 'Siparişinizi takip edin', to: '/order-tracking' },
      { label: 'İadenizi organize edin', to: '/returns' },
      { label: 'Servis noktaları', to: '/contact' },
      { label: 'Satış noktaları', to: '/contact' },
      { label: 'Teslimat ve iade koşulları', to: '/returns' },
      { label: 'Garanti koşulları', to: '/warranty' },
      { label: 'Sıkça sorulan sorular', to: '/faq' },
      { label: 'Orijinal olmayan ürünler', to: '/support' },
      { label: 'Ürün güvenlik bilgileri', to: '/support' },
    ],
  },
  {
    heading: 'Hakkımızda',
    links: [
      { label: 'James Dysnklon Vakfı', to: '/about' },
      { label: 'Dysnklon Store', to: '/contact' },
      { label: 'Newsroom', to: '/campaigns' },
      { label: 'Dysnklon hakkında', to: '/about' },
      { label: 'Kariyer', to: '/about' },
    ],
  },
]

export const legalNav: NavLink[] = [
  { label: 'Güvenlik ve gizlilik', to: '/privacy' },
  { label: 'Çerez politikası', to: '/privacy#cerezler' },
  { label: 'İşlem rehberi', to: '/support' },
  { label: 'Kullanım koşulları', to: '/returns' },
]

export const usps: UspDef[] = [
  {
    id: 'shipping',
    icon: 'truck',
    title: 'Ücretsiz kargo',
    linkLabel: 'Detaylı bilgi',
    detail: 'Türkiye genelindeki tüm siparişlerde kargo ücretsizdir. Siparişler genellikle 1–3 iş günü içinde teslim edilir.',
  },
  {
    id: 'returns',
    icon: 'return',
    title: '14 gün içinde iade',
    linkLabel: 'İade koşulları',
    detail: 'Teslimattan itibaren 14 gün içinde, ürünü orijinal ambalajıyla ücretsiz iade edebilirsiniz.',
  },
  {
    id: 'installments',
    icon: 'card',
    title: 'Vade farksız 9 taksit fırsatı',
    linkLabel: 'Koşullar',
    detail: 'Anlaşmalı kredi kartlarıyla vade farksız 9 taksit seçeneği.',
  },
  {
    id: 'warranty',
    icon: 'shield',
    title: '2 yıl garanti',
    linkLabel: 'Garanti bilgileri',
    detail: 'Tüm makineler, satın alma tarihinden itibaren 2 yıl üretici garantisi kapsamındadır.',
  },
]

/** Kurgusal iletişim kanalları (gerçek numara/adres değildir). */
export const contactChannels = [
  { icon: 'phone', label: 'Bizi arayabilirsiniz', href: 'tel:+900000000000' },
  { icon: 'mail', label: 'Mail atın.', href: 'mailto:destek@dysnklon.example' },
  { icon: 'chat', label: 'WhatsApp', href: 'https://wa.me/900000000000' },
] as const
