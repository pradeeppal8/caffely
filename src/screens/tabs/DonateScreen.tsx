import React from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CampaignCard from '../../components/CampaignCard';
import { TAB_BAR_SPACE } from '../../components/TabBar';
import { campaigns } from '../../data/mock';
import { colors } from '../../theme';

export default function DonateScreen() {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <FlatList
        data={campaigns}
        keyExtractor={c => c.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Donate</Text>
            <Text style={styles.sub}>Support your mosque and community campaigns.</Text>
          </View>
        }
        ItemSeparatorComponent={Sep}
        renderItem={({ item }) => (
          <CampaignCard
            campaign={item}
            onDonate={() =>
              Alert.alert('JazakAllahu khayran', `Donation flow for “${item.title}” goes here.`)
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

function Sep() {
  return <View style={styles.sep} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 20, paddingBottom: TAB_BAR_SPACE + 16 },
  header: { marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  sep: { height: 14 },
});
