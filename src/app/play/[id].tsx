import { AnswerBar } from '@/components/game/answer-bar';
import { GameHeader } from '@/components/game/game-header';
import { LetterRing } from '@/components/game/letter-ring';
import { RoundActions } from '@/components/game/round-actions';
import { RoundCenter } from '@/components/game/round-center';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { KeyboardAvoider } from '@/components/ui/keyboard-avoider';
import { Screen } from '@/components/ui/screen';
import { CATEGORIES, getCategory, PACE_SECONDS, type RoundDef } from '@/features/game/data';
import { localDate } from '@/features/progress/types';
import { buildReviewRound, buildRound, REVIEW_ID } from '@/features/learning/srs';
import { useGame } from '@/features/game/use-game';
import { getState, useProgress } from '@/features/progress/store';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { BackHandler, useWindowDimensions, View } from 'react-native';
import { useKeyboardState } from 'react-native-keyboard-controller';

export default function PlayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pace } = useProgress();
  // Tur bir kez, ekran açılırken kurulur: havuzdan harf başına bir kelime (önce tekrar zamanı gelenler).
  const [round] = React.useState<RoundDef | null>(() => {
    const p = getState();
    const today = localDate();
    if (id === REVIEW_ID) return buildReviewRound(CATEGORIES, p.words, today, Object.keys(p.solved));
    const category = getCategory(id);
    return category ? buildRound(category, p.words, today) : null;
  });
  if (!round) return <Redirect href="/" />;
  return <Round category={round} seconds={PACE_SECONDS[pace]} />;
}

function Round({ category, seconds }: { category: RoundDef; seconds: number }) {
  const [confirmQuit, setConfirmQuit] = React.useState(false);
  const onFinish = React.useCallback(() => router.replace('/result'), []);
  const g = useGame(category, seconds, onFinish);

  // Kompakt düzen: klavye açıkken ya da kısa ekranda (yatay, küçük telefon) Pas/İpucu üst çubuğa çıkar,
  // o satırın yeri halkaya kalır.
  const keyboardVisible = useKeyboardState((k) => k.isVisible);
  const { height } = useWindowDimensions();
  const compact = keyboardVisible || height < 600;
  const actions = <RoundActions compact={compact} locked={g.locked} canHint={g.canHint} onPass={g.pass} onHint={g.hint} />;

  // Android geri tuşu turu sessizce bitirmesin.
  React.useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setConfirmQuit(true);
      return true;
    });
    return () => sub.remove();
  }, []);

  return (
    <Screen scroll={false}>
      {/* Klavye açılınca halka küçülür (LetterRing kalan alana göre ölçeklenir), cevap çubuğu klavyenin üstünde kalır. */}
      <KeyboardAvoider className="gap-3">
        <GameHeader
          title={category.name}
          points={g.points}
          streak={g.streak}
          onClose={() => setConfirmQuit(true)}
          actions={compact ? actions : undefined}
        />
        <LetterRing states={g.states} index={g.index}>
          <RoundCenter
            word={g.word}
            hintLevel={g.hints[g.index]}
            secondsLeft={g.secondsLeft}
            totalSeconds={g.totalSeconds}
            feedback={g.feedback}
          />
        </LetterRing>
        <View className="gap-2 pb-2">
          <AnswerBar locked={g.locked} resetKey={g.index * 100 + (g.feedback ? 1 : 0)} onSubmit={g.submit} />
          {compact ? null : actions}
        </View>
      </KeyboardAvoider>

      <ConfirmDialog
        open={confirmQuit}
        title="Turdan çıkılsın mı?"
        description="Bu turdaki puanın ve ilerlemen kaydedilmez."
        cancelLabel="Oynamaya devam et"
        confirmLabel="Turdan çık"
        destructive
        onCancel={() => setConfirmQuit(false)}
        onConfirm={() => {
          setConfirmQuit(false);
          router.back();
        }}
      />
    </Screen>
  );
}
