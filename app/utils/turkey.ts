/** 81 il ve seçili ilçeler (diğer iller için "Merkez") — ödeme ve adres formlarında bağımlı seçim için. */
export const CITIES = [
  'ADANA', 'ADIYAMAN', 'AFYONKARAHİSAR', 'AĞRI', 'AKSARAY', 'AMASYA', 'ANKARA', 'ANTALYA', 'ARDAHAN', 'ARTVİN', 'AYDIN', 'BALIKESİR',
  'BARTIN', 'BATMAN', 'BAYBURT', 'BİLECİK', 'BİNGÖL', 'BİTLİS', 'BOLU', 'BURDUR', 'BURSA', 'ÇANAKKALE', 'ÇANKIRI', 'ÇORUM', 'DENİZLİ',
  'DİYARBAKIR', 'DÜZCE', 'EDİRNE', 'ELAZIĞ', 'ERZİNCAN', 'ERZURUM', 'ESKİŞEHİR', 'GAZİANTEP', 'GİRESUN', 'GÜMÜŞHANE', 'HAKKARİ', 'HATAY',
  'IĞDIR', 'ISPARTA', 'İSTANBUL', 'İZMİR', 'KAHRAMANMARAŞ', 'KARABÜK', 'KARAMAN', 'KARS', 'KASTAMONU', 'KAYSERİ', 'KİLİS', 'KIRIKKALE',
  'KIRKLARELİ', 'KIRŞEHİR', 'KOCAELİ', 'KONYA', 'KÜTAHYA', 'MALATYA', 'MANİSA', 'MARDİN', 'MERSİN', 'MUĞLA', 'MUŞ', 'NEVŞEHİR', 'NİĞDE',
  'ORDU', 'OSMANİYE', 'RİZE', 'SAKARYA', 'SAMSUN', 'ŞANLIURFA', 'SİİRT', 'SİNOP', 'ŞIRNAK', 'SİVAS', 'TEKİRDAĞ', 'TOKAT', 'TRABZON',
  'TUNCELİ', 'UŞAK', 'VAN', 'YALOVA', 'YOZGAT', 'ZONGULDAK',
] as const

const DISTRICTS: Record<string, string[]> = {
  İSTANBUL: ['ADALAR', 'ATAŞEHİR', 'AVCILAR', 'BAĞCILAR', 'BAKIRKÖY', 'BEŞİKTAŞ', 'BEYKOZ', 'BEYOĞLU', 'ESENYURT', 'EYÜPSULTAN', 'FATİH', 'KADIKÖY', 'KARTAL', 'MALTEPE', 'PENDİK', 'SARIYER', 'ŞİŞLİ', 'ÜMRANİYE', 'ÜSKÜDAR'],
  ANKARA: ['ALTINDAĞ', 'ÇANKAYA', 'ETİMESGUT', 'GÖLBAŞI', 'KEÇİÖREN', 'MAMAK', 'POLATLI', 'SİNCAN', 'YENİMAHALLE'],
  İZMİR: ['BALÇOVA', 'BAYRAKLI', 'BORNOVA', 'BUCA', 'ÇİĞLİ', 'GAZİEMİR', 'KARŞIYAKA', 'KONAK', 'NARLIDERE', 'URLA'],
  BURSA: ['GEMLİK', 'İNEGÖL', 'MUDANYA', 'NİLÜFER', 'OSMANGAZİ', 'YILDIRIM'],
  ANTALYA: ['ALANYA', 'KEPEZ', 'KONYAALTI', 'MANAVGAT', 'MURATPAŞA'],
  KOCAELİ: ['DARICA', 'GEBZE', 'GÖLCÜK', 'İZMİT', 'KÖRFEZ'],
  ESKİŞEHİR: ['ODUNPAZARI', 'TEPEBAŞI'],
}

export function districtsOf(city: string): string[] {
  return DISTRICTS[city] ?? ['MERKEZ']
}

export const cityOptions = CITIES.map((c) => ({ value: c, label: c }))
