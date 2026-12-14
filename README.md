# Ringly

Alfabe çemberiyle İngilizce kelime oyunu. Expo SDK 58 · expo-router · NativeWind · Reanimated.

## Başlangıç

```bash
npm install --legacy-peer-deps
npx expo start
```

Reanimated ve SVG Expo Go'da hazır gelir. İleride Expo Go'da olmayan native bir paket eklersen development build gerekir: `npx expo run:ios` / `npx expo run:android`.

## Giriş ve bulutta ilerleme

Misafir modu kurulumsuz çalışır. Google ile giriş ve Supabase eşitlemesi için: **`docs/AUTH_SETUP.md`**
(Supabase SQL, Google OAuth istemcileri, `.env`, development build). Google girişi Expo Go'da çalışmaz.

## Tasarım sistemi

Kurallar: `.claude/skills/mobile-ui-design/SKILL.md`. Claude Code bu skill'i otomatik yükler.

- Renk token'ları: `global.css` (tek kaynak) → `tailwind.config.js` → `src/lib/theme.ts` (SVG/nav aynası)
- Atomlar: `src/components/ui/`
- Ekranlar: `src/app/index.tsx` (Bugün), `src/app/play/[id].tsx` (oyun), `src/app/result.tsx` (sonuç)
- Oyun: `src/features/game/` (kelimeler, saf oyun mantığı, tur hook'u), ilerleme: `src/features/progress/store.ts` (AsyncStorage)

### Durumları önizleme

Dashboard'u farklı durumlarda açmak için:

- `ringly:///?demo=loading`: skeleton
- `ringly:///?demo=empty`: yeni kullanıcı / boş durum
- `ringly:///?demo=error`: hata ve tekrar dene

Web'de: `http://localhost:8081/?demo=empty`

## Komutlar

```bash
npm run typecheck   # tsc --noEmit
npm test            # Android ön ayarıyla bileşen stil testleri
npm run lint        # expo lint
```
