# Google ile giriş + bulutta ilerleme: kurulum

Uygulama bu adımlar yapılmadan da çalışır: Google butonu kapalı görünür, herkes misafir olarak oynar.
Aşağıdakiler bir kez yapılır. Paket adı / bundle id: **`com.keyofsoftware.ringly`** (app.json).

## 1. Supabase

1. Supabase panelinde projeni aç → **SQL Editor** → `supabase/migrations/20261214000000_progress.sql` dosyasının içeriğini yapıştır → **Run**.
   Bu; `progress` ve `rounds` tablolarını, satır düzeyinde güvenlik kurallarını (herkes yalnızca kendi verisini görür) ve hesap silme fonksiyonunu kurar.
2. **Project Settings → API**: `Project URL` ve `anon` (publishable) anahtarını not al.
   `service_role` anahtarını **asla** uygulamaya koyma.

## 2. Google Cloud (OAuth istemcileri)

[console.cloud.google.com](https://console.cloud.google.com) → yeni proje (ör. "Ringly").

1. **APIs & Services → OAuth consent screen** (Google Auth Platform): External, uygulama adı "Ringly", destek e-postası.
   Kapsamlar: `email`, `profile`, `openid`. Uygulama "Testing" durumundayken yalnızca **Test users** listesine eklediğin Gmail hesapları giriş yapabilir.
2. **Credentials → Create credentials → OAuth client ID**, üç istemci:

| Tür | Ayar | Nereye |
|---|---|---|
| **Web application** | (yönlendirme adresi gerekmez) | Client ID → `.env` `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` ve Supabase'e. Client secret → yalnızca Supabase'e. |
| **Android** | Paket: `com.keyofsoftware.ringly`, SHA-1: aşağıya bak | Yalnızca Google'da durur (kodda kullanılmaz) |
| **iOS** | Bundle ID: `com.keyofsoftware.ringly` | Client ID → `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, "iOS URL scheme" → `GOOGLE_IOS_URL_SCHEME` |

**Android SHA-1** (her imzalama anahtarı için ayrı bir Android istemcisi ya da parmak izi):
- Yerel `npx expo run:android`: önce bir kez `npx expo prebuild -p android`, sonra
  `keytool -list -v -keystore android/app/debug.keystore -alias androiddebugkey -storepass android -keypass android`
- EAS build: `eas credentials -p android` → kullanılan keystore'un SHA-1'i
- Play Store: Play Console → **Uygulama imzalama** → "App signing key certificate" SHA-1

## 3. Supabase'de Google sağlayıcısı

**Authentication → Sign In / Providers → Google**:
- **Enable**
- **Client IDs**: Web client ID'yi yaz; virgülle Android ve iOS client ID'lerini de ekle
- **Client Secret**: Web istemcisinin secret'ı
- **Skip nonce checks**: **açık** (iOS'ta Google Sign-In kütüphanesi nonce gönderir; açık değilse iOS girişi "nonce" hatası verir)

## 4. `.env`

```bash
cp .env.example .env
```
ve değerleri doldur. `.env` git'e girmez. EAS ile derleyeceksen aynı değerleri EAS'a da ver:
`eas env:create --environment development --name EXPO_PUBLIC_SUPABASE_URL --value ...` (her değişken ve her ortam için).

## 5. Development build (Google girişi Expo Go'da çalışmaz)

Google Sign-In native bir modüldür; Expo Go'da yoktur. Bir kez kendi geliştirme uygulamanı kur:

```bash
# A) Kendi bilgisayarında (Android Studio + bir emülatör ya da USB ile telefon)
npx expo run:android

# B) Bulutta (Android Studio gerekmez): https://expo.dev hesabı ile
npm i -g eas-cli && eas login
eas build --profile development --platform android   # çıkan .apk'yı telefona kur
```

Sonra her gün yalnızca `npx expo start` yeterli; telefondaki "Ringly (dev)" uygulaması koda bağlanır.
Native bir paket eklemediğin sürece yeniden derlemen gerekmez. `.env` değişirse `npx expo start -c` ile yeniden başlat.

## 6. Kontrol listesi

- Karşılama ekranında "Google ile devam et" **açık** görünüyor (kapalıysa altındaki cümle nedenini söyler).
- Giriş sonrası Hesap ekranında "İlerlemen bulutta · az önce".
- Supabase → **Table Editor → progress**: kullanıcının satırı var; bir tur oynayınca **rounds**'a satır düşüyor.
- Misafirken oynayıp sonra giriş yap: XP ve oyun sayısı hesaba **eklenir**, misafir kaydı telefondan silinir.

## Sorun giderme

| Belirti | Sebep / çözüm |
|---|---|
| `DEVELOPER_ERROR` (Android) | SHA-1 ya da paket adı Google'daki Android istemcisiyle uyuşmuyor. Ya da `webClientId` yerine Android client ID yazılmış: `.env`'de **Web** client ID olmalı. |
| "nonce" hatası (iOS) | Supabase Google sağlayıcısında **Skip nonce checks**'i aç. |
| "Unacceptable audience in id_token" | Supabase'deki Client IDs listesine Web (ve Android/iOS) client ID'leri eklenmemiş. |
| Yalnızca bazı hesaplar giriş yapabiliyor | OAuth consent screen "Testing" durumunda: hesabı Test users'a ekle ya da uygulamayı yayınla. |
| Buton kapalı: "Expo Go'da çalışmaz" | Beklenen davranış: development build kullan (adım 5). |
| Buton kapalı: "yapılandırılmadı" | `.env` eksik ya da Metro eski değerleri tutuyor: `npx expo start -c`. |

## Mağazaya çıkmadan önce

- Google'ın marka kuralları giriş butonunda resmi **"G" logosunu** ister: logoyu [Google'ın marka kitinden](https://developers.google.com/identity/branding-guidelines) al, `assets/` altına koy ve `src/components/auth/google-button.tsx` içinde butona ekle.
- iOS'ta Google ile giriş sunan uygulamalar App Store kuralı 4.8 gereği genellikle **Sign in with Apple** da sunmalı (`expo-apple-authentication` + Supabase Apple sağlayıcısı). Misafir modu olduğu için zorunlu olmayabilir; incelemeden önce kuralı kontrol et.
- Hesap silme uygulama içinde var (Hesap → Hesabı sil), App Store kuralı 5.1.1(v) için gerekli.
