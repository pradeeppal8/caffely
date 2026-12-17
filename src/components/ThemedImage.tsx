import React from 'react';
import { Image, ImageSourcePropType, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

/**
 * A picture repainted with the colours from the admin panel, keeping its light and shadow.
 * Each repaintable part comes as two extra layers made from the original picture:
 *  - `tint` / `shade`: the green brand parts (logo, banner, buttons…) → `color`
 *  - `bgTint` / `bgShade` (optional): the dark app screen inside a phone mockup → `background`
 * A `*Tint` layer is a white shape drawn in the colour; its `*Shade` layer puts the original
 * light and shadow back on top.
 */
export type ThemedSource = {
  source: ImageSourcePropType;
  tint: ImageSourcePropType;
  shade: ImageSourcePropType;
  bgTint?: ImageSourcePropType;
  bgShade?: ImageSourcePropType;
};

export default function ThemedImage({
  image,
  color,
  background,
  style,
}: {
  image: ThemedSource;
  color: string;
  /** Screen colour for phone mockups (leave out to keep the original dark screen). */
  background?: string;
  /** Size / position of the picture (as for an <Image>). */
  style: StyleProp<ViewStyle>;
}) {
  const bg = background && image.bgTint && image.bgShade;
  return (
    <View style={style} pointerEvents="none">
      <Image source={image.source} style={styles.fill} resizeMode="contain" accessibilityIgnoresInvertColors />
      {bg ? (
        <>
          <Image source={image.bgTint!} style={[styles.fill, { tintColor: background }]} resizeMode="contain" />
          <Image source={image.bgShade!} style={styles.fill} resizeMode="contain" />
        </>
      ) : null}
      <Image source={image.tint} style={[styles.fill, { tintColor: color }]} resizeMode="contain" />
      <Image source={image.shade} style={styles.fill} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
});
