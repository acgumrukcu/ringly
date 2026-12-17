import { Avatar } from '@/components/auth/avatar';
import { GoogleButton } from '@/components/auth/google-button';
import { SyncStatusRow } from '@/components/auth/sync-status';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Screen, Section } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { deleteAccount, signOut, useAuth } from '@/features/auth/store';
import { levelFromXp } from '@/features/game/engine';
import { useProgress } from '@/features/progress/store';
import { setSfxEnabled, useSfxEnabled } from '@/features/sound/sfx';
import { LINKS, openLink } from '@/lib/links';
import { THEME } from '@/lib/theme';
import { router } from 'expo-router';
import { ArrowLeft, Cloud, Compass, LogOut, Mail, ShieldCheck, Smartphone, Trash, Volume2, VolumeX } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { Pressable, Switch, View } from 'react-native';

/** Hesap: misafirse girişe davet, giriş yapmışsa profil + eşitleme + çıkış/silme. */
export default function AccountScreen() {
  const { status, user } = useAuth();
  const p = useProgress();
  const level = levelFromXp(p.xp);
  const [dialog, setDialog] = React.useState<'signOut' | 'delete' | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const signedIn = status === 'signedIn' && user;

  return (
    <Screen>
      <View className="flex-row items-center gap-3 pt-2">
        <IconButton icon={ArrowLeft} accessibilityLabel="Geri" onPress={() => router.back()} />
        <Text variant="title2" accessibilityRole="header">
          Hesap
        </Text>
      </View>

      <Card className="flex-row items-center gap-4">
        <Avatar name={signedIn ? user.name : null} url={signedIn ? user.avatarUrl : null} size={56} />
        <View className="flex-1 gap-0.5">
          <Text variant="title3" numberOfLines={1}>
            {signedIn ? (user.name ?? 'Ringly oyuncusu') : 'Misafir oyuncu'}
          </Text>
          <Text variant="subhead" numberOfLines={1}>
            {signedIn ? user.email : `Seviye ${level.number}, ${level.name}. ${p.xp} XP`}
          </Text>
        </View>
      </Card>

      {signedIn ? (
        <Section title="İlerleme">
          <Card className="gap-3">
            <Text variant="subhead">
              Seviye {level.number}, {level.name}. {p.xp} XP, {p.games} oyun.
            </Text>
            <SyncStatusRow />
          </Card>
        </Section>
      ) : (
        <Card variant="hero" padding="lg" className="gap-4">
          <View className="gap-1">
            <Text variant="title2" className="text-hero-foreground">
              İlerlemeni kaybetme
            </Text>
            <Text variant="subhead" className="text-hero-foreground/80">
              Google ile giriş yap; seviyen, yıldızların ve rekorların hesabına aktarılsın ve telefon değiştirsen de seninle gelsin.
            </Text>
          </View>
          <View className="gap-2">
            <Row icon={Smartphone} text="Şu an: yalnızca bu telefonda" />
            <Row icon={Cloud} text="Girişten sonra: bulutta, tüm cihazlarında" />
          </View>
          <GoogleButton label="Google ile giriş yap" onHero />
        </Card>
      )}

      {signedIn ? (
        <Section title="Oturum">
          <View className="gap-2">
            {error ? (
              <Text variant="subhead" accessibilityRole="alert" className="text-destructive">
                {error}
              </Text>
            ) : null}
            <Button label="Çıkış yap" icon={LogOut} variant="secondary" block loading={busy && dialog === null} onPress={() => setDialog('signOut')} />
            <Button label="Hesabı sil" icon={Trash} variant="destructiveSoft" block onPress={() => setDialog('delete')} />
          </View>
        </Section>
      ) : null}

      <Section title="Ayarlar">
        <SoundSetting />
      </Section>

      <Section title="Hakkında">
        <View className="gap-2">
          <Button label="Nasıl oynanır" icon={Compass} variant="outline" block haptic={false} onPress={() => router.push('/tour')} />
          <Button label="Gizlilik politikası" icon={ShieldCheck} variant="outline" block haptic={false} onPress={() => openLink(LINKS.privacy)} />
          <Button label="Destek: parsdizayn@gmail.com" icon={Mail} variant="outline" block haptic={false} onPress={() => openLink(LINKS.support)} />
        </View>
      </Section>

      <ConfirmDialog
        open={dialog === 'signOut'}
        title="Çıkış yapılsın mı?"
        description="İlerlemen hesabında kalır. Tekrar giriş yaptığında kaldığın yerden devam edersin."
        cancelLabel="Vazgeç"
        confirmLabel="Çıkış yap"
        onCancel={() => setDialog(null)}
        onConfirm={async () => {
          setDialog(null);
          setBusy(true);
          await signOut();
          setBusy(false);
          router.back();
        }}
      />
      <ConfirmDialog
        open={dialog === 'delete'}
        title="Hesap kalıcı olarak silinsin mi?"
        description="Seviyen, yıldızların, rekorların ve tur geçmişin silinir. Bu işlem geri alınamaz."
        cancelLabel="Vazgeç"
        confirmLabel="Hesabı kalıcı olarak sil"
        destructive
        onCancel={() => setDialog(null)}
        onConfirm={async () => {
          setDialog(null);
          setError(null);
          setBusy(true);
          const r = await deleteAccount();
          setBusy(false);
          if (r.ok) router.back();
          else setError(r.message ?? 'Hesap silinemedi.');
        }}
      />
    </Screen>
  );
}

/** Ses efektleri anahtarı: satırın tamamı dokunulabilir (44pt+), ekran okuyucuya tek bir anahtar olarak görünür. */
function SoundSetting() {
  const enabled = useSfxEnabled();
  const { colorScheme } = useColorScheme();
  const t = THEME[colorScheme ?? 'light'];
  return (
    <Card padding="none">
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: enabled }}
        accessibilityLabel="Ses efektleri"
        accessibilityHint="Geri sayım, doğru ve yanlış cevap seslerini açar ya da kapatır"
        onPress={() => setSfxEnabled(!enabled)}
        className="min-h-14 flex-row items-center gap-3 px-4 py-3 active:opacity-80">
        <Icon as={enabled ? Volume2 : VolumeX} tokenSize="md" className="text-primary" />
        <View className="flex-1 gap-0.5">
          <Text variant="callout">Ses efektleri</Text>
          <Text variant="caption">Geri sayım, doğru ve yanlış cevap sesleri</Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={setSfxEnabled}
          trackColor={{ false: t.muted, true: t.primary }}
          thumbColor={t.card}
          ios_backgroundColor={t.muted}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
        />
      </Pressable>
    </Card>
  );
}

function Row({ icon, text }: { icon: typeof Cloud; text: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <Icon as={icon} tokenSize="md" className="text-accent" />
      <Text variant="callout" className="text-hero-foreground">
        {text}
      </Text>
    </View>
  );
}
