import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import * as React from 'react';
import { Modal, Pressable, View } from 'react-native';

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Uygulama içi onay. `Alert.alert` web'de çalışmadığı ve marka dışı göründüğü için bu kullanılır.
 * Güvenli seçenek (vazgeç) birincil butondur; yıkıcı eylem ikincil ve kırmızı metinlidir.
 */
export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel = 'Vazgeç', destructive, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <Pressable accessibilityLabel="Kapat" onPress={onCancel} className="flex-1 items-center justify-center bg-black/50 px-6">
        <Pressable accessibilityRole="none" onPress={() => {}} className="w-full max-w-[400px] gap-5 rounded-xl bg-card p-5">
          <View className="gap-1.5">
            <Text variant="title3" accessibilityRole="header">
              {title}
            </Text>
            <Text variant="subhead">{description}</Text>
          </View>
          <View className="gap-2">
            <Button label={cancelLabel} block onPress={onCancel} />
            <Button label={confirmLabel} variant={destructive ? 'destructiveSoft' : 'secondary'} block onPress={onConfirm} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
