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
        display: ['Fredoka_600SemiBold'],
        'display-bold': ['Fredoka_700Bold'],
        sans: ['PlusJakartaSans_400Regular'],
        'sans-medium': ['PlusJakartaSans_500Medium'],
        'sans-semibold': ['PlusJakartaSans_600SemiBold'],
        'sans-bold': ['PlusJakartaSans_700Bold'],
      },
      // Tip ölçeği: [boyut, satır yüksekliği]. Yalnızca bu adlar kullanılır.
      fontSize: {
        display: ['34px', { lineHeight: '40px', letterSpacing: '-0.5px' }],
        title1: ['28px', { lineHeight: '34px', letterSpacing: '-0.3px' }],
        title2: ['22px', { lineHeight: '28px' }],
        title3: ['18px', { lineHeight: '24px' }],
        body: ['16px', { lineHeight: '24px' }],
        callout: ['15px', { lineHeight: '22px' }],
        subhead: ['14px', { lineHeight: '20px' }],
        label: ['13px', { lineHeight: '16px' }],
        caption: ['12px', { lineHeight: '16px' }],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
    },
  },
  plugins: [],
};
