import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge özel tip ölçeğimizi ve font ailelerimizi tanımazsa
 * `text-title2` gibi bir sınıfı renk sanıp `text-foreground` ile çakıştırır ve birini siler.
 * Yeni bir fontSize / fontFamily anahtarı eklediğinde buraya da ekle.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: ['display', 'title1', 'title2', 'title3', 'body', 'callout', 'subhead', 'label', 'caption'],
        },
      ],
      'font-family': [
        { font: ['display', 'display-bold', 'sans', 'sans-medium', 'sans-semibold', 'sans-bold'] },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
