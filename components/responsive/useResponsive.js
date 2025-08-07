import { useState } from 'react';
import { Dimensions, useWindowDimensions } from 'react-native';

export const useResponsive = () => {
  const window = useWindowDimensions(); // Auto-updates on orientation change
  const [baseDimensions] = useState({
    width: Math.min(Dimensions.get('window').width, Dimensions.get('window').height),
    height: Math.max(Dimensions.get('window').width, Dimensions.get('window').height),
  });

  const isLandscape = window.width > window.height;

  // Main scaling function
  const scale = (size, basedOn = 'width') => {
    const ratio = basedOn === 'width'
      ? window.width / baseDimensions.width
      : window.height / baseDimensions.height;
    return size * Math.min(ratio, 1.2);
  };

  // For font scaling (more conservative)
  const scaleFont = (size) => {
    const ratio = Math.min(
      window.width / baseDimensions.width,
      window.height / baseDimensions.height
    );
    return Math.max(size, size * ratio * 0.95); // Never smaller than original
  };

  return {
    width: window.width,
    height: window.height,
    isLandscape,
    scale,
    scaleFont,
    baseWidth: baseDimensions.width,
    baseHeight: baseDimensions.height,
  };
};
