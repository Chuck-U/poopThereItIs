import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const SearchPoo = ({ color = '#000', ...props }: SvgProps) => {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
      {/* Magnifying glass lens (circle made with path) */}
      <Path
        d="M17 10c0 2.76-2.24 5-5 5s-5-2.24-5-5 2.24-5 5-5 5 2.24 5 5z"
        stroke={color}
        strokeWidth={2}
        fill="none"
      />
      {/* Magnifying glass handle */}
      <Path
        d="M21 21l-4.35-4.35"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Swirled poo inside the lens - using only path */}
      <Path
        d="M9.5 8c-0.8 0-1.5 0.7-1.5 1.5 0 0.4 0.2 0.8 0.5 1.1 0.3 0.3 0.7 0.4 1.1 0.4 0.4 0 0.8-0.1 1.1-0.4 0.3-0.3 0.5-0.7 0.5-1.1 0-0.8-0.7-1.5-1.5-1.5zm0 0.5c0.5 0 0.9 0.4 0.9 0.9 0 0.3-0.1 0.5-0.3 0.7-0.2 0.2-0.5 0.3-0.8 0.3-0.3 0-0.5-0.1-0.7-0.3-0.2-0.2-0.3-0.5-0.3-0.7 0-0.5 0.4-0.9 0.9-0.9z"
        fill={color}
      />
    </Svg>
  );
};
