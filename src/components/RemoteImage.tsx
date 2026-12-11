import React, { useState } from 'react';
import { Image, ImageStyle, StyleSheet, View, ViewStyle } from 'react-native';
import MosqueIcon from './MosqueIcon';
import { colors } from '../theme';

type Props = { uri: string; style: ViewStyle & ImageStyle };

/** Image that falls back to a branded placeholder if offline or the URL fails. */
export default function RemoteImage({ uri, style }: Props) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={[style, styles.fallback]}>
      <MosqueIcon size={28} color={colors.green600} />
      {!failed && (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: colors.green100,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
