import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, G, Path, Polygon, Text as SvgText } from 'react-native-svg';
import { useAppTheme } from '../../context/ThemeContext';
import { Streets, useMapColors, VB_H, VB_W } from './StylizedMap';

export type Pt = [number, number];

/** Point at `t` (0-1) along a polyline, by distance. */
export function pointAlong(route: Pt[], t: number): Pt {
  const seg = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      const k = seg[i] ? d / seg[i] : 0;
      return [route[i][0] + (route[i + 1][0] - route[i][0]) * k, route[i][1] + (route[i + 1][1] - route[i][1]) * k];
    }
    d -= seg[i];
  }
  return route[route.length - 1];
}

/** Heading (degrees) of the segment the point at `t` is on. */
function headingAt(route: Pt[], t: number) {
  const a = pointAlong(route, Math.max(0, t - 0.01));
  const b = pointAlong(route, Math.min(1, t + 0.01));
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
}

type Props = {
  route: Pt[];
  /** Driver progress along the route, 0-1. */
  progress: number;
  /** Initials in the driver bubble. */
  driverLabel: string;
  driverColor: string;
};

/**
 * Delivery map: route line, destination pin and the driver moving along it.
 * Drawn in SVG (no map SDK / API key). Swap for react-native-maps + live GPS in production.
 */
export default function RouteMap({ route, progress, driverLabel, driverColor }: Props) {
  const { colors } = useAppTheme();
  const map = useMapColors();
  const [x, y] = pointAlong(route, progress);
  const heading = headingAt(route, progress);
  const end = route[route.length - 1];
  const path = `M ${route.map(p => p.join(' ')).join(' L ')}`;

  return (
    <Svg style={StyleSheet.absoluteFill} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice">
      <Streets {...map} />
      <Path d={path} stroke={colors.primary} strokeWidth={6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {/* destination */}
      <G x={end[0]} y={end[1]}>
        <Circle r={15} fill={colors.primary} />
        <Path d="M0 -8 C -5 -8 -7 -4 -7 -1 C -7 4 0 9 0 9 C 0 9 7 4 7 -1 C 7 -4 5 -8 0 -8 Z" fill="#FFFFFF" />
        <Circle cy={-1.5} r={2.5} fill={colors.primary} />
      </G>
      {/* driver: direction arrow + avatar bubble above it */}
      <G x={x} y={y}>
        <Circle r={15} fill={colors.primary} />
        <G rotation={heading}>
          <Polygon points="-6,-7 9,0 -6,7 -2,0" fill="#FFFFFF" />
        </G>
        <G y={-44}>
          <Path d="M -9 17 L 0 27 L 9 17 Z" fill={colors.primary} />
          <Circle r={21} fill={colors.primary} />
          <Circle r={17} fill={driverColor} />
          <SvgText y={6} fontSize={14} fontWeight="900" fill="#FFFFFF" textAnchor="middle">
            {driverLabel}
          </SvgText>
        </G>
      </G>
    </Svg>
  );
}
