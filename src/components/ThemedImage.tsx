import React from 'react';
import { Image, ImageSourcePropType, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

/**
 * A picture whose green brand parts (logo, banner, buttons…) are repainted in the theme colour
 * from the admin panel, keeping their light and shadow. Each picture comes with two extra layers
 * (made from the original): `tint` — white shape of the green parts, drawn in `color` — and
 * `shade` — the original light/shadow, laid back on top.
 */
export type ThemedSource = {
  source: ImageSourcePropType;
  tint: ImageSourcePropType;
  shade: ImageSourcePropType;
};

export default function ThemedImage({
  image,
  color,
  style,
}: {
  image: ThemedSource;
  color: string;
  /** Size / position of the picture (as for an <Image>). */
  style: StyleProp<ViewStyle>;
}) {
  return (
    <View style={style} pointerEvents="none">
      <Image source={image.source} style={styles.fill} resizeMode="contain" accessibilityIgnoresInvertColors />
      <Image source={image.tint} style={[styles.fill, { tintColor: color }]} resizeMode="contain" />
      <Image source={image.shade} style={styles.fill} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
});
