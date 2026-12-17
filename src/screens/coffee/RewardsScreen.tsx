import React from 'react';
import { Alert, Pressable, ScrollView, Share, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import QRCode from 'react-native-qrcode-svg';
import Clipboard from '@react-native-clipboard/clipboard';
import { Copy } from 'lucide-react-native';
import ScreenHeader from '../../components/coffee/ScreenHeader';
import PillButton from '../../components/auth/PillButton';
import { APP_NAME, mix, useAppTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import { referralCode, referralMessage } from '../../data/rewards';
import { referralLink } from '../../services/deepLinks';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Rewards'>;

export default function RewardsScreen({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const { profile } = useApp();
  const code = referralCode(profile.email || 'guest');
  const link = referralLink(code);
  /** Very light shade of the theme colour (admin → Mobile App Color Palette) behind the QR. */
  const qrLight = mix(colors.primary, 0.82);
  /** Deep shade of the theme colour for the squares (contrast stays 7:1+, so it still scans). */
  const qrDark = mix(colors.primary, -0.62);

  const copy = () => {
    Clipboard.setString(code);
    Alert.alert('Copied', `Referral code ${code} copied to clipboard.`);
  };

  const share = () => Share.share({ message: referralMessage(code, link) }).catch(() => {});

  const info = () =>
    Alert.alert(
      `${APP_NAME} Rewards`,
      'Share your referral code. When a friend signs up with it, you both get a free coffee voucher.',
    );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <ScreenHeader title={`${APP_NAME} Rewards`} onBack={() => navigation.goBack()} onInfo={info} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Get Free Coffee!</Text>
        <Text style={[styles.text, { color: colors.textMuted }]}>
          Get a free coffee discount voucher every time your friend joins via your referral code.
        </Text>

        <View style={[styles.qrBox, { backgroundColor: colors.surface }]}>
          {/* QR in the theme colour: deep shade squares on a light tint (strong contrast, so
              every camera can still scan it). */}
          <View style={[styles.qrInner, { backgroundColor: qrLight }]}>
            {/* Scanning opens the Caffely website with this referral code. */}
            <QRCode value={link} size={210} color={qrDark} backgroundColor={qrLight} />
          </View>
        </View>

        <Text style={[styles.caption, { color: colors.textMuted }]}>
          Copy or share the referral code below:
        </Text>
        <Pressable
          onPress={copy}
          accessibilityRole="button"
          accessibilityLabel={`Copy referral code ${code}`}
          style={({ pressed }) => [
            styles.codeBox,
            { backgroundColor: colors.surface },
            pressed && { opacity: 0.8 },
          ]}>
          <Text style={[styles.code, { color: colors.text }]}>{code}</Text>
          <Copy size={18} color={colors.primary} />
        </Pressable>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.divider }]}>
        <PillButton title="Share Referral Code" onPress={share} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 24, alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '800', marginTop: 8 },
  text: { fontSize: 15, lineHeight: 23, textAlign: 'center', marginTop: 14 },
  qrBox: { borderRadius: 20, padding: 18, marginTop: 28 },
  qrInner: { padding: 12, borderRadius: 8 },
  caption: { fontSize: 14, marginTop: 28 },
  codeBox: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    height: 56,
    borderRadius: 14,
    marginTop: 14,
  },
  code: { fontSize: 18, fontWeight: '800', letterSpacing: 2 },
  footer: { borderTopWidth: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
});
