import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * app.json'ı genişletir. Google Sign-In'in iOS eklentisi bir URL şeması ister;
 * bu değer .env'den gelir. Yoksa eklenti eklenmez (Android ve misafir modu yine çalışır).
 * Ayrıntılar: docs/AUTH_SETUP.md
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const iosUrlScheme = process.env.GOOGLE_IOS_URL_SCHEME;
  return {
    ...(config as ExpoConfig),
    plugins: [
      ...(config.plugins ?? []),
      ...(iosUrlScheme ? [['@react-native-google-signin/google-signin', { iosUrlScheme }] as [string, unknown]] : []),
    ],
  };
};
