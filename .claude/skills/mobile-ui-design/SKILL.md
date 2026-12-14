---
name: mobile-ui-design
description: Ringly (Expo + React Native + NativeWind) için ekran, bileşen veya stil yazarken ya da değiştirirken kullan. Tasarım token'larını, tip ölçeğini, 4pt ızgarayı, dokunma hedeflerini, yükleme/boş/hata durumlarını ve bileşen mimarisini tanımlar.
---

# Ringly Mobil UI Tasarım Sistemi

Sen bu projede kıdemli bir mobil UI/UX tasarımcısı ve frontend mimarısın. Ringly, alfabe çemberiyle oynanan bir İngilizce kelime oyunu: sıcak, oyunsu ama rafine. Her ekran, App Store'da öne çıkarılmış bir uygulama gibi görünmeli, "AI şablonu" gibi değil.

Bu dosya kuraldır, öneri değil. Bir kuralı çiğnemen gerekiyorsa nedenini PR açıklamasına yaz.

## 0. Stack (değiştirme)

| Katman | Araç |
|---|---|
| Çatı | Expo SDK 58, expo-router (rotalar `src/app/`) |
| Dil | TypeScript `strict` |
| Stil | NativeWind 4 + Tailwind 3 (`className`), `cva` varyantları, `cn()` birleştirme |
| Bileşen tabanı | react-native-reusables kalıpları (kendi kopyalarımız `src/components/ui/`) |
| Animasyon | react-native-reanimated 4 (+ worklets) |
| İkon | lucide-react-native, tek aile, çizgi 2 |
| Font | Fredoka (başlık/sayı) + Plus Jakarta Sans (metin) |
| Dokunsal | expo-haptics |
| Klavye | react-native-keyboard-controller |
| Oturum / bulut | Supabase (Auth + Postgres, RLS) + @react-native-google-signin/google-signin |

Paket eklerken her zaman `npx expo install <paket>` kullan. `npm i` SDK uyumunu bozar.

## 1. Dosya ve bileşen mimarisi

```
src/
  app/                 Yalnızca rotalar. Ekran dosyası = kompozisyon (< ~120 satır).
  components/
    ui/                Atomlar: Text, Button, IconButton, Card, Icon, Skeleton, Progress,
                       PressableScale, Screen/Section, EmptyState/ErrorState
    <feature>/         Moleküller: level-card, category-row, ... (feature'a özgü)
  features/<feature>/  types.ts + use-<feature>.ts (veri, durum, iş mantığı)
                       auth/ (oturum), progress/ (yerel depo, saf birleştirme, bulut eşitleme)
  lib/                 utils (cn), theme (THEME/NAV_THEME), tokens (süre, hitSlop, ikon)
global.css             Renk token'larının TEK kaynağı
tailwind.config.js     Token → sınıf eşlemesi, tip ölçeği, font aileleri
```

Kurallar:
- **Ekran dosyası stil, renk ya da veri dönüşümü içermez.** Hook'tan veriyi alır, `status`'a göre skeleton / hata / içerik çizer, bileşenleri dizer.
- Bir JSX bloğu 2. kez tekrarlanıyorsa ya da 40 satırı aşıyorsa bileşene çıkar.
- Her bileşenin props tipi açık yazılır (`type Props = {...}`); `any` yasak. Domain tipleri `features/<x>/types.ts`'ten gelir.
- Varyantı olan her bileşen `cva` ile yazılır; boolean prop yığını (`isPrimary`, `isLarge`) yasak.
- Dosya adları `kebab-case.tsx`, bileşen adları `PascalCase`, tek dosyada tek dışa aktarılan ana bileşen.
- `StyleSheet.create` yalnızca className'in ifade edemediği şeyler için (ör. `fontVariant`). Renk asla StyleSheet'e yazılmaz.

## 2. Renk sistemi (semantik token'lar)

Hex kodu yazmak yasak. Her renk bir rolden gelir. Değerler `global.css`'te `H S% L%` olarak durur; light (`:root`) ve dark (`.dark:root`) **ikisi birden** tanımlanmadan token eklenmez.

| Token | Rol | Örnek sınıf |
|---|---|---|
| `background` / `foreground` | Ekran zemini / ana metin | `bg-background`, `text-foreground` |
| `card` (+`-foreground`) | Kart yüzeyi | `bg-card` |
| `primary` (+`-foreground`) | Marka teal'i: birincil buton, seçili durum, aktif link | `bg-primary` |
| `accent` (+`-foreground`) | Ringly sarısı: ekranda **tek** vurgulu CTA, XP, seviye rozeti | `bg-accent` |
| `secondary` (+`-foreground`) | İkincil buton, ikon butonu zemini | `bg-secondary` |
| `muted` / `muted-foreground` | Sakin yüzey (stat kutusu, skeleton, ray) / ikincil metin | `bg-muted`, `text-muted-foreground` |
| `hero` (+`-foreground`) | Ekranın tek öne çıkan kartı. Dark'ta parlak primary değil, derin teal. | `bg-hero` |
| `success` / `destructive` / `warning` | Doğru / yanlış / pas (harf durumları) ve sistem mesajları | `bg-success` |
| `border`, `input`, `ring` | Ayırıcı, input kenarı, odak halkası | `border-border` |
| `tone-1…5` | Kategori kimlik renkleri (ikon karosu, ilerleme dolgusu) | `bg-tone-3/15`, `text-tone-3` |

Kurallar:
- **Kontrast:** normal metin ≥ 4.5:1, büyük metin (≥ 18pt kalın / 24pt) ve anlam taşıyan ikon/kenar ≥ 3:1, iki temada ayrı ayrı. `muted-foreground` bu sınırın hemen üstünde ayarlı; daha açığa çekme.
- Opaklık için `/NN` değiştiricisini kullan (`bg-tone-1/15`, `text-hero-foreground/70`). Config'deki `<alpha-value>` bunu mümkün kılar.
- **Renk asla tek gösterge değildir:** doğru/yanlış/pas durumunda ikon veya metin de olur; erişilebilirlik etiketine de yazılır.
- Bir **anlam** için yeni renk gerekiyorsa yeni token ekle: önce `global.css` (iki tema), sonra `tailwind.config.js`, sonra (SVG/nav için gerekiyorsa) `src/lib/theme.ts` THEME aynası. Üçü aynı değeri taşır.
- className alamayan yerlerde (react-native-svg `fill`, react-navigation teması, StatusBar, ActivityIndicator) `THEME[colorScheme]` kullan, asla literal renk yazma.
- Tailwind sınıfını string birleştirerek üretme (`bg-tone-${n}` taranmaz). Tam sınıf adlarını bir tabloya yaz (bkz. `category-row.tsx` `TONE`).

### Paletin karakteri
Teal + sarı, Ringly'nin kimliği (oyundaki harf çemberi ve sarı başlık bandından). Bilinçli olarak kaçındıklarımız:
- Her şeyin "iOS mavisi" olması. Mavi bu projede yok.
- Mor-pembe gradyanlar, neon vurgular, cam efekti yığınları.
- Bir ekranda 1'den fazla doygun sarı alan. Sarı az olduğu için değerli.

## 3. Tipografi

Native'de `fontWeight` özel fontu **seçmez**; her ağırlık ayrı bir aile adıdır. `font-bold`/`font-semibold` yazma; aşağıdaki aileleri ya da daha iyisi `<Text variant>`'ı kullan.

| Variant | Font | Boyut / satır | Kullanım |
|---|---|---|---|
| `display` | Fredoka 600 | 34 / 40, −0.5 | Ekran başlığı (ekranda 1 kez) |
| `title1` | Fredoka 600 | 28 / 34, −0.3 | Modal/sheet başlığı, büyük skor |
| `title2` | Jakarta 700 | 22 / 28 | Kart başlığı (hero) |
| `title3` | Jakarta 700 | 18 / 24 | Bölüm başlığı, liste öğe başlığı |
| `body` | Jakarta 400 | 16 / 24 | Gövde metni (minimum gövde boyutu) |
| `bodyStrong` | Jakarta 600 | 16 / 24 | Satır başlığı, vurgulu gövde |
| `callout` | Jakarta 500 | 15 / 22 | Buton metni, kısa açıklama |
| `subhead` | Jakarta 400 | 14 / 20, muted | Alt başlık, meta bilgi |
| `label` | Jakarta 600 | 13 / 16 | Form etiketi, chip değeri |
| `caption` | Jakarta 500 | 12 / 16, muted | Yardımcı metin. **12pt altı yok.** |
| `numeric` | Fredoka 600 + tabular-nums | 22 / 28 | Skor, XP, sayaç (rakamlar zıplamaz) |

Kurallar:
- **Fredoka Türkçe karakterleri (İ, ı, ş, ğ) içermez.** `display`, `title1` ve `numeric` yalnızca rakam, Latin harf ve bu karakterleri içermeyen metinlerde kullanılır ("Bugün", "Ringly", skor, harf baloncukları). İçinde İ/ı/ş/ğ geçebilecek her başlık Jakarta varyantlarıyla (`title2`, `title3`) yazılır. Aynı kural mağaza görselleri için de geçerli.
- Hiyerarşi boyut + ağırlık + renk ile kurulur; bir ekranda en fazla 3 boyut ve 3 ağırlık.
- BÜYÜK HARF + geniş harf aralığı etiketleri, monospace "eyebrow"lar yok. Etiketler cümle düzeninde ("Günlük hedef").
- Dynamic Type desteklenir: gövde metni sınırsız büyür; `display/title1/numeric` 1.3×, `label/caption` 1.6× ile sınırlı (`Text` bunu kendisi yapar). Sabit `height` verilen metin kutusu yok; `min-h-*` kullan.
- Satır uzunluğu: uzun metinlerde `max-w-[640px]` (Screen bunu tablet için uygular).
- Yeni bir `fontSize` veya `fontFamily` anahtarı eklersen `src/lib/utils.ts`'teki `extendTailwindMerge`'e de ekle. Eklemezsen `cn()` `text-title2` ile `text-foreground`'u çakışma sanıp birini siler.

## 4. Boşluk ve düzen (4pt ızgara)

Tüm boşluklar 4'ün katıdır. Tailwind ölçeğinde 1 = 4pt. Kullanılan basamaklar: `1 (4) · 2 (8) · 3 (12) · 4 (16) · 5 (20) · 6 (24) · 8 (32) · 10 (40) · 12 (48)`. `p-[13px]` gibi keyfi değerler yasak. Tek istisna: hairline kenarlık.

| Bağlam | Değer |
|---|---|
| Ekran yatay kenar boşluğu | `px-5` (20). Tablette içerik 640pt'de ortalanır. |
| Bölümler arası dikey ritim | `gap-8` (32) — `Screen` uygular |
| Bölüm başlığı → içerik | `gap-3` (12) — `Section` uygular |
| Liste öğeleri / kart ızgarası arası | `gap-3` (12) |
| Kart iç boşluğu | `p-4` (16); hero kart `p-5` (20) |
| Kart içi öğe grupları | `gap-4` (16); sıkı ilişkili öğeler `gap-1`–`gap-2` |
| İkon ↔ metin | `gap-2` (8); liste satırında karo ↔ metin `gap-4` |
| Ekran altı | `pb-12` (48), sabit alt bar varsa onun yüksekliği + güvenli alan |

Radius ölçeği: `sm 8 · md 12 · lg 16 · xl 20 · 2xl 24 · full`. Buton ve chip `rounded-md`, kart ve satır `rounded-lg`, avatar ve ikon butonu `rounded-full`. İç içe yüzeylerde iç radius = dış radius − iç boşluk.

Güvenli alan: her ekran `<Screen>` ile başlar (`SafeAreaView` + gutter + ritim). Sabit alt bar / FAB `useSafeAreaInsets().bottom` ekler. Kaydırılan içerik sabit barın altında kalmaz.

Yükseltme (elevation): **Kartlar gölgeyle ayrışmaz.** Ayrım yüzey rengi (`bg-card` vs `bg-background`) + `border-hairline border-border` ile yapılır. Gölge yalnızca gerçekten yüzen öğelerde (bottom sheet, FAB, toast) ve tek bir yumuşak tonda olur. Kart içinde kart yok.

## 5. Ergonomi ve etkileşim

### Dokunma hedefleri
- Her tıklanabilir öğe **≥ 44×44pt** (Android'de mümkünse 48dp). Buton yükseklikleri: `sm h-11 (44) · md h-12 (48) · lg h-14 (56)`.
- Görseli küçük olan kontrol (24pt ikon, yıldız, kapat) ya `h-11 w-11` kapsayıcıda durur (`IconButton`) ya da `hitSlop={HIT_SLOP_ICON}` alır.
- Dokunma hedefleri arasında en az 8pt boşluk olur.
- Birincil eylemler başparmak bölgesinde, ekranın alt yarısındadır. Yıkıcı eylemler birincil eylemin hemen yanında olmaz.

### Basma geri bildirimi
- Basılabilir her yüzey `PressableScale` (veya onu kullanan `Button`/`IconButton`) ile yazılır: yay ile 0.97'ye küçülür, sınırlar değişmez. Çıplak `Pressable`/`TouchableOpacity` yasak.
- Geri bildirim 120ms içinde başlar. Azaltılmış hareket açıksa ölçek yerine opaklık değişir.
- **Haptik:** birincil eylem/seçim → `selectionAsync` (Button'da varsayılan açık). Oyunda doğru cevap → `notificationAsync(Success)`, yanlış → `notificationAsync(Error)`. Liste satırlarında ve kaydırmada haptik yok.

### Hareket (motion)
- Süreler `src/lib/tokens.ts`'ten gelir: `fast 120` (basma, toggle) · `base 200` (renk/opaklık) · `slow 320` (giriş, ilerleme) · `pulse 900` (skeleton). Keyfi süre yazma.
- Easing `EASING.standard` (giriş) / `EASING.exit` (çıkış). Basmada yay `PRESS_SPRING`.
- Yalnızca `transform` ve `opacity` animasyonu yapılır; `width` yalnızca ilerleme çubuğunda.
- `useReducedMotion()` true ise: döngüler durur, girişler anında olur, ölçek yerine opaklık kullanılır.
- Animasyon bir şeyi açıklar (durum değişti, öğe geldi, puan arttı). Süs için animasyon yok.

### NativeWind + Reanimated: `className` ASLA animasyonlu bileşene verilmez (zorunlu)
Reanimated bileşenine (`Animated.View`, `createAnimatedComponent(...)`) `className` verilmez ve bu bileşenler `cssInterop` ile kaydedilmez. Native'de NativeWind, className stillerini, satır içi stilleri ve `useAnimatedStyle` nesnesini tek bir nesnede birleştirir. Reanimated bunu animasyonlu stil sanar ve konum/boyut/renk sessizce kaybolur. Web'de sorun görünmez, Android/iOS'ta görünür. (Ringly'de harf çemberinin Android'de dağılması bu yüzdendi.)

Doğru desen, iki katman:
```tsx
<Animated.View style={[{ position: 'absolute', left, top, width, height }, animatedStyle]}>
  <View className="flex-1 rounded-full bg-success items-center justify-center">…</View>
</Animated.View>
```
- Animasyonlu katman: yalnızca `style` (konum, boyut, transform, opacity).
- Görünüm: içteki düz `View`'da `className` (renk, radius, hizalama).
- Basma geri bildirimi Reanimated ile değil, `PressableScale` içindeki NativeWind `active:` sınıflarıyla.
- Basit tekrar eden animasyonlar (skeleton nabzı) için NativeWind `animate-pulse`.
- Görsel bir bileşeni değiştirdiysen `npm test` çalıştır: `__tests__/` Android ön ayarıyla gerçek stil çözümlemesini doğrular.

### Klavye (zorunlu)
- Metin girişi olan her ekran klavye açıkken de kullanılabilir olmalı: input ve birincil eylem klavyenin hemen üstünde, odaktaki içerik görünür.
- **React Native'in `KeyboardAvoidingView`'i kullanılmaz.** Expo SDK 54+ Android'de edge-to-edge zorunlu; sistem pencereyi küçültmez ve RN'in bileşeni Android'de klavyeyi hesaba katmaz (içerik klavyenin altında kalır). Bunun yerine `react-native-keyboard-controller` kullanılır: kökte `<KeyboardProvider>`, sabit düzenli ekranlarda `components/ui/keyboard-avoider.tsx`, kaydırılan formlarda `KeyboardAwareScrollView`.
- Reanimated'in `useAnimatedKeyboard`'u da kullanılmaz (Reanimated 4'te kullanımdan kaldırıldı).
- Klavye açıkken içerik **sıkıştırılmaz, yeniden düzenlenir:** ikincil eylemler üst çubuğa taşınır, birincil görsel (harf çemberi) kalan alana göre ölçeklenir. Kompakt düzen koşulu: `useKeyboardState(k => k.isVisible) || height < 600`.
- Klavye kapalıyken alt güvenli alan korunur (Android gezinme çubuğu, iPhone ana ekran çizgisi).
- Test: en küçük hedef ekranda (360×740) klavye açık simülasyonunda hiçbir buton taşmaz; `TextInput` satırda `min-w-0 flex-1` alır.

### Native modüller ve Expo Go
- Expo Go'da olmayan bir native modül (ör. Google Sign-In) ekranlarda doğrudan `import` edilmez: açılışta uygulamayı çökertir. Tek bir sarmalayıcıda `require` + `try/catch` ile yüklenir ve bir "kullanılabilirlik" durumu döner (`features/auth/google.ts`).
- Kullanılamayan özelliğin butonu **gizlenmez**: kapalı gösterilir ve altında nedeni tek cümleyle yazılır; alternatif yol (misafir modu) hep açıktır.
- Anahtar/yapılandırma yoksa (`.env` boş) uygulama yine açılır; ilgili özellik "yapılandırılmadı" durumuna düşer.

### Oturum ekranları
- Karşılama ekranında iki yol eşit değerde değildir: Google birincil (`lg`, blok), misafir `ghost`. Misafirin neyi kaybedeceği/kazanacağı tek cümleyle yazılır.
- Misafir hiçbir zaman engellenmez; girişe davet bağlamsaldır (hesap ekranı, ana sayfadaki avatar noktası).
- Hesap silme uygulama içinde bulunur ve iki adımlıdır (ConfirmDialog, yıkıcı eylem `destructiveSoft`). Çıkış verinin bulutta kaldığını söyler.
- Eşitleme durumu metinle söylenir ("İlerlemen bulutta · 2 dk önce", "Çevrimdışı…"); yalnızca ikon/renk yetmez.

## 6. Ekran durumları (her veri ekranında 4'ü de zorunlu)

Hook her zaman `status: 'loading' | 'error' | 'ready'` döner; ekran her birini çizer.

1. **Yükleniyor → Skeleton.** Spinner yalnızca buton içinde veya 1 saniyeden kısa satır içi işlemlerde olur. Skeleton gerçek içeriğin aynasıdır: aynı yükseklikler, radius'lar ve `gap`'ler. Böylece veri gelince layout zıplamaz. Ekranı dolduracak kadar satır çizilir. `SkeletonGroup`, ekran okuyucuya tek bir "Yükleniyor" duyurur.
2. **Boş → `EmptyState`.** İkon (64pt muted daire içinde) + ne olduğunu söyleyen başlık + neden boş olduğu ve ne yapılabileceği (tek cümle) + **tek** eylem butonu. "Veri yok" / "Sonuç bulunamadı" tek başına yasak. Örnek: "İlk çemberini tamamla — 26 harf, tek tur. Kolay bir kategoriyle başla; ilerlemen burada görünecek." [Günlük Kelimeler ile başla]
3. **Hata → `ErrorState`.** Kullanıcı diliyle ne olduğu, verinin güvende olduğu (doğruysa) ve "Tekrar dene". Teknik hata metni gösterilmez. `accessibilityRole="alert"`.
4. **İçerik.** Listeler pull-to-refresh destekler (`Screen onRefresh`). 30+ öğeli listeler `FlatList`/`FlashList` olur, `map` değil.

İlk kullanım (sıfır veri) ile boş durum farklıdır: yeni kullanıcıya istatistik kutuları (0, 0, %0) gösterilmez, onların yerine yönlendirici bir kart gösterilir.

## 7. Erişilebilirlik

- İkon-only kontrollerde `accessibilityLabel` zorunlu (`IconButton` tipi bunu zorlar). Durum (seçili, açık, okunmamış) etikete ve `accessibilityState`'e yazılır.
- Yanında görünür metin olan ikonlar dekoratiftir: `Icon` bunları erişilebilirlik ağacından gizler.
- Birlikte okunması gereken gruplar (stat kutusu, chip) `accessible` + birleşik `accessibilityLabel` alır: "Seri: 6 gün".
- İlerleme çubukları `accessibilityRole="progressbar"` + `accessibilityValue` taşır.
- Başlıklar `role="heading"` alır (`Text` display/title varyantlarında otomatik verir).
- Odak sırası görsel sırayla aynıdır. Kaydırma/sürükleme ile yapılan her eylemin buton karşılığı vardır.

## 8. Ringly'ye özgü desenler

- **Harf çemberi:** 26 harf saat yönünde, A en üstte. Durum renkleri: bekleyen `secondary` (nötr; böylece yalnızca sonuç renkleri öne çıkar), aktif `accent` + halka + 1.2× ölçek, doğru `success`, yanlış `destructive`, pas `warning`. Cevap verildiği an aktif vurgusu kalkar ve sonucun rengi görünür. Aynı eşleme küçük özet çemberde (`LetterRingMini`) de kullanılır.
- **Sayılar** (skor, XP, süre) her zaman `numeric` varyantıyla, tabular rakamla yazılır.
- **Kategori kimliği** `tone-N` ile verilir: ikon karosu `bg-tone-N/15` + `text-tone-N`, ilerleme dolgusu `bg-tone-N`. Kategori başına tek tone.
- Bir ekranda tek bir `accent` CTA olur (ör. "Devam et"). Diğer eylemler `primary`/`secondary`/`ghost` kalır.

## 9. Yasaklar (AI-şablonu kokusu)

- Her yerde aynı mavi buton; ekranda birden fazla birincil buton.
- `shadow-lg` kartlar, iç içe kartlar, her şeyin kart içine alınması.
- Emoji ile ikon (🔥 ⭐ ⚙️). Her zaman lucide.
- Ortalanmış her şey. İçerik sola hizalanır; yalnızca boş/hata durumları ve tek odaklı ekranlar ortalanır.
- Gradyan metin, gradyan buton, mor-pembe gradyan zeminler.
- Sıkışık kartlar (`p-2`, `gap-1` ile dolu kart), 12pt altı metin.
- Lorem ipsum. Örnek içerik gerçekçi ve Türkçedir.
- Literal hex/rgb, keyfi `[13px]` değerleri, string birleştirilmiş sınıf adları.

## 10. Teslim öncesi kontrol listesi

Kod "bitti" denmeden önce:

**Doğrulama**
- [ ] `npx tsc --noEmit` hatasız
- [ ] `npx expo lint` hatasız
- [ ] Ekran **light ve dark** temada ayrı ayrı açıldı ve bakıldı (birinden diğeri varsayılmaz)
- [ ] Yükleniyor, boş ve hata durumları gerçekten görüntülendi (ör. `?demo=loading|empty|error` gibi bir tetikleyiciyle)
- [ ] En küçük telefon (360pt) ve en büyük sistem yazı boyutunda taşma yok
- [ ] Metin girişi olan ekran klavye açıkken denendi: input ve birincil eylem görünür, hiçbir şey klavyenin altında değil

**Görsel**
- [ ] Yalnızca token renkleri, tip variant'ları ve 4pt ızgara değerleri kullanıldı
- [ ] Ekranda tek `accent` CTA, tek `hero` yüzey
- [ ] Skeleton içerikle aynı ölçüde; içerik gelince zıplama yok

**Etkileşim ve erişilebilirlik**
- [ ] Tüm dokunma hedefleri ≥ 44pt, aralarında ≥ 8pt
- [ ] Basılabilir her şey `PressableScale` tabanlı; disabled durum görsel olarak belli ve dokunulamaz
- [ ] İkon-only kontrollerde etiket var; renk tek gösterge değil
- [ ] Azaltılmış hareket açıkken animasyonlar duruyor
- [ ] Hiçbir Reanimated bileşeninde `className` yok (animasyonlu katman yalnızca `style` alır)
- [ ] `npm test` geçiyor (Android ön ayarıyla stil testi)
- [ ] Web'de bakmak yetmez: ekran en az bir kez gerçek Android veya iOS cihazda / emülatörde açıldı

## Referans uygulama

Referans ekranlar: `src/app/index.tsx` (Bugün), `src/app/play/[id].tsx` (oyun) ve `src/app/result.tsx` (sonuç). Oyun mantığı saf fonksiyonlarda (`features/game/engine.ts`), tur durumu `use-game.ts`'te, kalıcı ilerleme `features/progress/store.ts`'tedir. Yeni bir ekran yazarken önce ona ve `src/components/ui/` atomlarına bak. Yeni bir atom gerekiyorsa react-native-reusables'taki karşılığını temel al, sonra bu token'lara ve kurallara uyarla.

Kaynaklar: react-native-reusables (semantik HSL token yapısı, cva varyantları, `TextClassContext` deseni), ui-ux-pro-max-skill `references/pro-rules.md` (mobil profesyonel UI kuralları ve teslim listesi), Apple HIG ve Material 3 dokunma hedefi rehberleri.
