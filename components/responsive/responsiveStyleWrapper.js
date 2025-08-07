import { Dimensions, StyleSheet } from 'react-native';

const { width, height } = Dimensions.get('window');

// Base dimensions (iPhone 11 - 414x896)
const BASE_WIDTH = 414;
const BASE_HEIGHT = 896;

export const responsiveStyleWrapper = (styles) => {
  // Calculate ratios
  const widthRatio = width / BASE_WIDTH;
  const heightRatio = height / BASE_HEIGHT;

  // Create responsive styles
  const responsiveStyles = {};

  Object.keys(styles).forEach((key) => {
    const style = styles[key];
    const responsiveStyle = {};

    Object.keys(style).forEach((property) => {
      const value = style[property];

      // Handle numeric values that should scale
      if (typeof value === 'number') {
        // Scale font sizes, padding, margins, etc.
        if (
          property.includes('fontSize') ||
          property.includes('height') ||
          property.includes('width') ||
          property.includes('padding') ||
          property.includes('margin') ||
          property.includes('borderRadius') ||
          property.includes('gap') ||
          property.includes('top') ||
          property.includes('bottom') ||
          property.includes('left') ||
          property.includes('right')
        ) {
          // Use width ratio for horizontal properties, height ratio for vertical
          const ratio = property.includes('width') || property.includes('left') || property.includes('right')
            ? widthRatio
            : heightRatio;

          // Apply scaling with limits
          responsiveStyle[property] = Math.round(value * Math.min(ratio, 1.2));
        } else {
          responsiveStyle[property] = value;
        }
      } else {
        responsiveStyle[property] = value;
      }
    });

    responsiveStyles[key] = responsiveStyle;
  });

  return StyleSheet.create(responsiveStyles);
};
