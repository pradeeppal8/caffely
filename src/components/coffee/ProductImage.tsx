import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { TakeawayCup } from '../auth/PhoneMockup';
import { CUP_ASPECT, MenuItem } from '../../data/coffee';

/**
 * Product picture: bundled cup photo for coffees, remote photo (cover) for food,
 * drawn cup as a last resort. `size` is the cup height.
 */
export default function ProductImage({
  item,
  size,
  fill,
}: {
  item?: MenuItem;
  size: number;
  /** Scale the cup to ~78% of the parent's height (grid cards of any width). */
  fill?: boolean;
}) {
  if (item?.photo) {
    return (
      <Image
        source={item.photo}
        style={fill ? styles.fill : { height: size, width: size * CUP_ASPECT }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
    );
  }
  if (item?.image) {
    return <Image source={{ uri: item.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />;
  }
  return <TakeawayCup size={size} sleeve={item?.sleeve ?? '#B8754F'} />;
}

const styles = StyleSheet.create({
  fill: { height: '78%', aspectRatio: CUP_ASPECT },
});
