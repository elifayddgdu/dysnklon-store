import { expect, test, type Page } from '@playwright/test'

/**
 * Ana alışveriş akışı (Firebase yapılandırılmamışsa yerel demo modunda çalışır):
 * kayıt → arama → sepete ekleme → kupon → ödeme (simülasyon) → sipariş geçmişi → favoriler → adresler → çıkış.
 */
const email = `e2e-${Date.now()}@ornek.com`
const password = 'Deneme1234'

async function register(page: Page): Promise<void> {
  await page.goto('/register', { waitUntil: 'networkidle' })
  await page.getByRole('textbox', { name: 'Adı', exact: true }).fill('Ece')
  await page.getByRole('textbox', { name: 'Soyadı', exact: true }).fill('Test')
  await page.getByLabel('E-posta adresi').fill(email)
  await page.getByRole('textbox', { name: 'Şifre', exact: true }).fill(password)
  await page.getByLabel('Şifre (tekrar)').fill(password)
  await page.getByRole('checkbox', { name: /okudum, kabul ediyorum/ }).check()
  await page.getByRole('button', { name: 'Hesap oluştur' }).click()
  await expect(page).toHaveURL(/\/account$/)
}

test.describe.serial('alışveriş akışı', () => {
  let page: Page

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage()
  })

  test('giriş gerektiren sayfa giriş ekranına yönlendirir', async () => {
    await page.goto('/account/orders', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/\/login\?redirect=/)
    await expect(page.getByRole('heading', { name: 'Giriş yap' })).toBeVisible()
  })

  test('boş sepetle ödeme ekranına geçilemez', async () => {
    await page.goto('/checkout', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/\/(login|cart)/)
  })

  test('form doğrulaması Türkçe hata gösterir', async () => {
    await page.goto('/register', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Hesap oluştur' }).click()
    await expect(page.getByText('Adınızı girin.', { exact: true })).toBeVisible()
    await page.getByLabel('E-posta adresi').fill('yanlis')
    await expect(page.getByText('Lütfen geçerli bir e-posta adresi girin.')).toBeVisible()
  })

  test('kayıt olunca hesabım sayfası açılır', async () => {
    await register(page)
    await expect(page.getByText(`Hoş geldiniz, Ece Test`)).toBeVisible()
  })

  test('arama katmanı öneri gösterir ve sonuç sayfasına gider', async () => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Web sitesinde ara' }).click()
    const input = page.getByRole('combobox')
    await expect(input).toBeFocused()
    await expect(page.getByText('En Çok Arananlar')).toBeVisible()
    await input.fill('kablosuz')
    await expect(page.getByRole('listbox', { name: 'Arama önerileri' })).toBeVisible()
    await input.press('Enter')
    await expect(page).toHaveURL(/\/search\?q=kablosuz/)
    await expect(page.getByText(/sonuç/).first()).toBeVisible()
  })

  test('ESC arama katmanını kapatır', async () => {
    await page.getByRole('button', { name: 'Web sitesinde ara' }).click()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Web sitesinde ara' })).toBeHidden()
  })

  test('listeleme filtresi URL\'e yansır ve sonuçları daraltır', async () => {
    await page.goto('/category/supurge/kablosuz-supurge', { waitUntil: 'networkidle' })
    const total = page.locator('.toolbar__total')
    const before = await total.innerText()
    await page.locator('#listing-filters').getByRole('checkbox', { name: /Işıklı temizleme başlığı/ }).check()
    await expect(page).toHaveURL(/tags=teknoloji%3Aisik|tags=teknoloji:isik/)
    await expect(total).not.toHaveText(before)
  })

  test('ürün kartından sepete ekleme mini sepeti açar', async () => {
    await page.goto('/category/supurge/kablosuz-supurge?sort=price-asc', { waitUntil: 'networkidle' })
    await page.locator('.pcard').first().getByRole('button', { name: 'Sepete Ekle' }).click()
    const drawer = page.getByRole('dialog', { name: /Sepetiniz/ })
    await expect(drawer).toBeVisible()
    await expect(page.locator('.app-header__badge')).toHaveText('1')
    await drawer.getByRole('button', { name: 'Kapat' }).click()
    await expect(drawer).toBeHidden()
  })

  test('ürün detayından kuponlu ürün eklenir; sepette kupon uygulanır', async () => {
    await page.goto('/product/vx-001', { waitUntil: 'networkidle' })
    await page.locator('.buybox').getByRole('button', { name: 'Sepete Ekle' }).click()
    await page.goto('/cart', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: /Sepetiniz \(2\)/ })).toBeVisible()
    const total = page.locator('.cart__grand td')
    const before = await total.innerText()
    await page.getByRole('button', { name: 'İndirim kodunuz var mı?' }).click()
    await page.getByLabel('İndirim kodu').fill('YANLISKOD')
    await page.getByRole('button', { name: 'Uygula' }).click()
    await expect(page.getByText('Bu kod sepetinizdeki ürünler için geçerli değil.')).toBeVisible()
    await page.getByLabel('İndirim kodu').fill('VXCYCLONX9')
    await page.getByRole('button', { name: 'Uygula' }).click()
    await expect(page.getByText('VXCYCLONX9 kodu uygulandı.')).toBeVisible()
    await expect(total).not.toHaveText(before)
  })

  test('miktar artırılır ve kaldırma onay penceresi çıkar', async () => {
    const firstItem = page.locator('.cart__items > li').first()
    await firstItem.getByRole('button', { name: 'Artır' }).click()
    await expect(firstItem.locator('output')).toHaveText('2')
    await firstItem.getByRole('button', { name: 'Azalt' }).click()
    await firstItem.getByRole('button', { name: /sepetten kaldır/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Ürünü kaldır' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Vazgeç' }).click()
    await expect(page.locator('.cart__items > li')).toHaveCount(2)
  })

  test('ödeme: adres, teslimat, ödeme yöntemi ve sipariş onayı', async () => {
    await page.getByRole('button', { name: /Alışverişi tamamla/ }).click()
    await expect(page).toHaveURL(/\/checkout$/)
    await page.locator('#co-s1').waitFor()
    await page.getByLabel('Cep telefonu numarası').first().fill('321234567')
    await page.getByLabel('Mahalle').fill('Moda Mah.')
    await page.getByLabel('Sokak adı, bina numarası, kat numarası, daire').fill('Deneme Sk. No:1 D:2')
    await page.getByRole('combobox', { name: 'İl', exact: true }).selectOption('İSTANBUL')
    await page.getByRole('combobox', { name: 'İlçe', exact: true }).selectOption('KADIKÖY')
    await page.getByLabel('Posta kodu').fill('34710')
    // Adres formundaki telefon alanı
    await page.locator('.address-form').getByLabel('Cep telefonu numarası').fill('321234567')
    await page.getByRole('button', { name: 'Adresi kaydet ve kullan' }).click()
    await expect(page.locator('.address-card')).toHaveCount(1)
    await page.getByRole('button', { name: 'Teslimat seçeneklerine devam edin' }).click()
    await page.getByRole('button', { name: 'Ödeme ekranına devam edin' }).click()
    await expect(page.getByText('kart numarası, son kullanma tarihi veya CVV istenmez')).toBeVisible()
    await page.getByRole('button', { name: 'Siparişi onayla' }).click()
    await expect(page.getByText('Devam etmek için mesafeli satış sözleşmesini onaylayın.')).toBeVisible()
    await page.getByRole('checkbox', { name: /okudum, onaylıyorum/ }).check()
    await page.getByRole('button', { name: 'Siparişi onayla' }).click()
    await expect(page.getByRole('heading', { name: 'Siparişiniz alındı. Teşekkürler!' })).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText(/VX-\d{8}-\d{4}/)).toBeVisible()
  })

  test('sipariş geçmişi ve detayı', async () => {
    await page.goto('/account/orders', { waitUntil: 'networkidle' })
    await expect(page.locator('.ord__table tbody tr')).toHaveCount(1)
    await page.getByRole('link', { name: /Detaylar/ }).click()
    await expect(page.getByRole('heading', { name: /Sipariş VX-/ })).toBeVisible()
    await expect(page.getByText('Hazırlanıyor').first()).toBeVisible()
  })

  test('sepet sipariş sonrası boşalır', async () => {
    await page.goto('/cart', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'Sepetinizde ürün mevcut değil.' })).toBeVisible()
  })

  test('favorilere ekleme ve favoriler sayfası', async () => {
    await page.goto('/category/sac-bakimi/sac-kurutma', { waitUntil: 'networkidle' })
    await page.locator('.pcard').first().getByRole('button', { name: /favorilere ekle/ }).click()
    await expect(page.getByText('Ürün favorilerinize eklendi.')).toBeVisible()
    await page.goto('/account/favorites', { waitUntil: 'networkidle' })
    await expect(page.locator('.pcard')).toHaveCount(1)
  })

  test('adres düzenleme modalı ve silme onayı', async () => {
    await page.goto('/account/addresses', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Düzenle' }).click()
    const modal = page.getByRole('dialog', { name: 'Adresi düzenle' })
    await expect(modal).toBeVisible()
    await modal.getByLabel('Adres başlığı').fill('İş')
    await modal.getByRole('button', { name: 'Değişiklikleri kaydet' }).click()
    await expect(page.getByRole('heading', { name: 'İş' })).toBeVisible()
    await page.getByRole('button', { name: 'Sil' }).click()
    await page.getByRole('dialog', { name: 'Adresi sil' }).getByRole('button', { name: 'Sil' }).click()
    await expect(page.getByText('Kayıtlı adresiniz yok')).toBeVisible()
  })

  test('çıkış sonrası giriş ve misafir yönlendirmesi', async () => {
    await page.goto('/account', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Çıkış yap' }).click()
    await expect(page).toHaveURL(/\/$/)
    await page.goto('/login', { waitUntil: 'networkidle' })
    await page.getByLabel('E-posta adresi').fill(email)
    await page.getByLabel('Şifre').fill('YanlisSifre1')
    await page.getByRole('button', { name: 'Giriş yap' }).click()
    await expect(page.getByText('E-posta adresi veya şifre hatalı.')).toBeVisible()
    await page.getByLabel('Şifre').fill(password)
    await page.getByRole('button', { name: 'Giriş yap' }).click()
    await expect(page).toHaveURL(/\/account$/)
    await page.goto('/login', { waitUntil: 'networkidle' })
    await expect(page).toHaveURL(/\/account$/)
  })
})

test('404 sayfası Türkçe mesaj gösterir', async ({ page }) => {
  const res = await page.goto('/product/olmayan-urun', { waitUntil: 'networkidle' })
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Sayfa bulunamadı' })).toBeVisible()
})

test('mobil menü açılır, alt menü genişler ve ESC ile kapanır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Menüyü aç' }).click()
  const menu = page.getByRole('dialog', { name: 'Menü' })
  await expect(menu).toBeVisible()
  await menu.getByRole('button', { name: 'Saç bakımı' }).click()
  await expect(menu.getByRole('link', { name: 'Saç kurutma makineleri' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
})
