import { GoogleMark } from '@/components/auth/google-mark';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { AVAILABILITY_TEXT, googleAvailability } from '@/features/auth/google';
import { signIn } from '@/features/auth/store';
import * as React from 'react';
import { View } from 'react-native';

type Props = {
  label: string;
  /** Giriş sürerken diğer butonları kilitlemek için. */
  onBusyChange?: (busy: boolean) => void;
  /** Hero kartın (koyu teal) içinde: sarı CTA ve açık renk metin. */
  onHero?: boolean;
};

/**
 * Google ile giriş butonu + durumu. Kullanılamıyorsa (Expo Go, yapılandırma yok) buton kapalıdır
 * ve nedenini tek cümleyle söyler; hata olursa butonun hemen üstünde gösterir.
 * Google'ın marka kuralları gereği butonda resmi "G" işareti (GoogleMark) bulunur.
 */
export function GoogleButton({ label, onBusyChange, onHero }: Props) {
  const availability = React.useMemo(googleAvailability, []);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const press = async () => {
    setError(null);
    setBusy(true);
    onBusyChange?.(true);
    const r = await signIn();
    setBusy(false);
    onBusyChange?.(false);
    if (!r.ok && !r.cancelled) setError(r.message);
  };

  return (
    <View className="gap-2">
      {error ? (
        <Text variant="subhead" accessibilityRole="alert" className={onHero ? 'text-center text-hero-foreground' : 'text-center text-destructive'}>
          {error}
        </Text>
      ) : null}
      <Button
        label={label}
        leading={<GoogleMark />}
        variant={onHero ? 'accent' : 'primary'}
        size="lg"
        block
        loading={busy}
        disabled={availability !== 'ready'}
        onPress={press}
      />
      {availability !== 'ready' ? (
        <Text variant="caption" className={onHero ? 'px-4 text-center text-hero-foreground/80' : 'px-4 text-center'}>
          {AVAILABILITY_TEXT[availability]}
        </Text>
      ) : null}
    </View>
  );
}
