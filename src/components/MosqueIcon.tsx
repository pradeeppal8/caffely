import React from 'react';
import Svg, { Path } from 'react-native-svg';

type Props = { size?: number; color?: string };

export default function MosqueIcon({ size = 28, color = '#1B5A41' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2.5v2M7 11c0-3 2.4-5 5-6.2 2.6 1.2 5 3.2 5 6.2M5.5 21V11h13v10M3 21h18M10 21v-4a2 2 0 0 1 4 0v4M2.5 21V13.5M2.5 13.5l0-1.5M21.5 21v-7.5M21.5 13.5V12"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
