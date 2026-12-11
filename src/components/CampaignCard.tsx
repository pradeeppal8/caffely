import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { CalendarDays, Users } from 'lucide-react-native';
import RemoteImage from './RemoteImage';
import Button from './Button';
import { colors, radius } from '../theme';
import type { Campaign } from '../data/mock';

const gbp = (n: number) => `£${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

type Props = { campaign: Campaign; onDonate?: () => void; style?: ViewStyle };

export default function CampaignCard({ campaign, onDonate, style }: Props) {
  const pct = Math.min(1, campaign.raised / campaign.goal);
  return (
    <View style={[styles.card, style]}>
      <View>
        <RemoteImage uri={campaign.image} style={styles.image} />
        {campaign.badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{campaign.badge}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{campaign.title}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {campaign.description}
        </Text>
        <View style={styles.amountRow}>
          <Text style={styles.raised}>{gbp(campaign.raised)}</Text>
          <Text style={styles.goal}> raised of {gbp(campaign.goal)}</Text>
          <Text style={styles.pct}>{Math.round(pct * 100)}%</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct * 100}%` }]} />
        </View>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Users size={13} color={colors.textMuted} />
            <Text style={styles.metaText}>{campaign.donors} donors</Text>
          </View>
          <View style={styles.metaItem}>
            <CalendarDays size={13} color={colors.textMuted} />
            <Text style={styles.metaText}>{campaign.daysLeft} days left</Text>
          </View>
        </View>
        <Button title="Donate Now" onPress={onDonate} style={styles.btn} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEECE5',
  },
  image: { width: '100%', height: 150 },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: colors.gold,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  body: { padding: 16 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  desc: { fontSize: 13, color: colors.textMuted, marginTop: 4, lineHeight: 18 },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 12 },
  raised: { fontSize: 20, fontWeight: '800', color: colors.green800 },
  goal: { fontSize: 12, color: colors.textMuted, flex: 1 },
  pct: { fontSize: 12, fontWeight: '700', color: colors.green800 },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.green100,
    marginTop: 8,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: colors.green700, borderRadius: 4 },
  meta: { flexDirection: 'row', gap: 16, marginTop: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: colors.textMuted },
  btn: { marginTop: 14, height: 46 },
});
