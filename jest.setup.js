// Reanimated 4'ün native modülü jest'te çalışmaz: test için küçük bir JS taklidi.
jest.mock('react-native-worklets', () => ({}));
jest.mock('react-native-reanimated', () => {
  const { View, Text, ScrollView, Image } = require('react-native');
  const id = (v) => v;
  return {
    __esModule: true,
    default: { View, Text, ScrollView, Image, createAnimatedComponent: id },
    useAnimatedStyle: (fn) => fn(),
    useSharedValue: (v) => ({ value: v }),
    useReducedMotion: () => false,
    withSpring: id,
    withTiming: id,
    withRepeat: id,
    Easing: { bezier: () => id },
  };
});
