const { hairlineWidth } = require('nativewind/theme');

// <alpha-value> sayesinde `bg-primary/10` gibi opaklık değiştiricileri çalışır.
const token = (name) => `hsl(var(--${name}) / <alpha-value>)`;
const pair = (name) => ({ DEFAULT: token(name), foreground: token(`${name}-foreground`) });

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: token('background'),
        foreground: token('foreground'),
        border: token('border'),
        input: token('input'),
        ring: token('ring'),
        card: pair('card'),
        primary: pair('primary'),
        secondary: pair('secondary'),
        muted: pair('muted'),
        accent: pair('accent'),
        success: pair('success'),
        warning: pair('warning'),
        destructive: pair('destructive'),
        /** Ekran başına tek vurgulu yüzey; dark'ta parlak primary yerine derin ton. */
        hero: pair('hero'),
        /** Kadran: kobalt halka, üstündeki harfler, iç porselen yüz. */
        dial: { DEFAULT: token('dial'), rim: token('dial-rim'), foreground: token('dial-foreground'), correct: token('dial-correct'), wrong: token('dial-wrong') },
        face: token('face'),
        tone: {
          1: token('tone-1'),
          2: token('tone-2'),
          3: token('tone-3'),
          4: token('tone-4'),
          5: token('tone-5'),
        },
      },
      // Native'de fontWeight özel fontu seçmez: her ağırlık ayrı bir aile adıdır.
      fontFamily: {
        // Big Shoulders Display: dar, tabela/kadran yazısı. Rakamlar, harfler, büyük başlıklar.
        display: ['BigShouldersDisplay_800ExtraBold'],
        'display-bold': ['BigShouldersDisplay_900Black'],
        // Instrument Sans: arayüz metni.
        sans: ['InstrumentSans_400Regular'],
        'sans-medium': ['InstrumentSans_500Medium'],
        'sans-semibold': ['InstrumentSans_600SemiBold'],
        'sans-bold': ['InstrumentSans_700Bold'],
      },
      // Tip ölçeği: [boyut, satır yüksekliği]. Yalnızca bu adlar kullanılır.
      fontSize: {
        // display/title1 dar Big Shoulders ile dizilir: aynı okunurluk için bir kademe büyük.
        display: ['48px', { lineHeight: '50px', letterSpacing: '0.2px' }],
        title1: ['36px', { lineHeight: '40px', letterSpacing: '0.2px' }],
        title2: ['22px', { lineHeight: '28px' }],
        title3: ['18px', { lineHeight: '24px' }],
        body: ['16px', { lineHeight: '24px' }],
        callout: ['15px', { lineHeight: '22px' }],
        subhead: ['14px', { lineHeight: '20px' }],
        label: ['13px', { lineHeight: '16px' }],
        caption: ['12px', { lineHeight: '16px' }],
      },
      borderRadius: {
        // Panel köşeleri: ölçülü. Daire yalnızca kadran ve rozetlerde.
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '18px',
        '2xl': '22px',
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
    },
  },
  plugins: [],
};
