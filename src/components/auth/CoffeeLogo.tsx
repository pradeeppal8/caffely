import React from 'react';
import { Image } from 'react-native';

const LOGO = require('../../assets/images/logo.png');
/** Source image is 550 x 690 px. */
const ASPECT = 550 / 690;

type Props = {
  /** Rendered height in dp; width follows the logo's aspect ratio. */
  size?: number;
  /** Tint for the logo (it is a single-colour PNG with a transparent background). */
  color?: string;
  /** @deprecated Kept for call-site compatibility; the PNG's rim gap is already transparent. */
  cutoutColor?: string;
};

/** Brand mark: the steaming coffee cup logo (src/assets/images/logo.png). */
export default function CoffeeLogo({ size = 88, color }: Props) {
  return (
    <Image
      source={LOGO}
      accessibilityIgnoresInvertColors
      resizeMode="contain"
      style={[{ height: size, width: size * ASPECT }, color ? { tintColor: color } : null]}
    />
  );
}
