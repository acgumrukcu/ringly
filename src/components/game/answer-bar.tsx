import { Button } from '@/components/ui/button';
import { THEME } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { TextInput, View, type TextInputInstance } from 'react-native';

type Props = {
  locked: boolean;
  /** Harf değişince alanı temizlemek için. */
  resetKey: number;
  onSubmit: (v: string) => void;
};

/**
 * Cevap alanı + Gönder. (Pas / İpucu: RoundActions.) Klavye kapanmaz:
 * kilitliyken (geri bildirim gösterilirken) gönderim yok sayılır, alan odakta kalır.
 */
export function AnswerBar({ locked, resetKey, onSubmit }: Props) {
  const scheme = useColorScheme().colorScheme ?? 'light';
  const [value, setValue] = React.useState('');
  const ref = React.useRef<TextInputInstance>(null);

  React.useEffect(() => {
    setValue('');
    ref.current?.focus();
  }, [resetKey]);

  const send = () => {
    if (locked || !value.trim()) return;
    onSubmit(value);
  };

  return (
    <View className="gap-2">
      <View className="flex-row gap-2">
        <TextInput
          ref={ref}
          value={value}
          onChangeText={setValue}
          onSubmitEditing={send}
          submitBehavior="submit"
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          returnKeyType="send"
          placeholder="İngilizcesini yaz"
          placeholderTextColor={THEME[scheme].mutedForeground}
          accessibilityLabel="İngilizce cevap"
          className={cn(
            'h-14 min-w-0 flex-1 rounded-md border-2 border-input bg-card px-4 font-sans-semibold text-body text-foreground',
            locked && 'opacity-60'
          )}
        />
        <Button label="Gönder" variant="accent" size="lg" className="rounded-md" onPress={send} disabled={!value.trim()} />
      </View>
    </View>
  );
}
