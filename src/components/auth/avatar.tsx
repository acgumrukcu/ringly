import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { User } from 'lucide-react-native';
import * as React from 'react';
import { Image, View } from 'react-native';

type Props = { name?: string | null; url?: string | null; size?: number; className?: string };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toLocaleUpperCase('tr'))
    .join('');

/** Profil fotoğrafı → baş harfler → genel ikon (bu sırayla). Dekoratif: yanındaki metin adı söyler. */
export function Avatar({ name, url, size = 44, className }: Props) {
  const [failed, setFailed] = React.useState(false);
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (url && !failed) {
    return <Image source={{ uri: url }} style={box} onError={() => setFailed(true)} accessibilityIgnoresInvertColors />;
  }
  return (
    <View style={box} className={cn('items-center justify-center bg-secondary', className)}>
      {name ? (
        <Text variant="label" className="font-sans-bold text-secondary-foreground" style={{ fontSize: size * 0.36, lineHeight: size * 0.46 }}>
          {initials(name)}
        </Text>
      ) : (
        <Icon as={User} size={size * 0.5} className="text-secondary-foreground" />
      )}
    </View>
  );
}
