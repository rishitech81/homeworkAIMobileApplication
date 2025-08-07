import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';

const DOT_SIZE = 6;
const ACTIVE_WIDTH = 24;
const INACTIVE_COLOR = '#D9D9D9';
const ACTIVE_COLOR = '#FF7F23';
const ANIMATION_DURATION = 300;

export const Pagination = ({ data, activeIndex }) => {
  const animatedValues = useRef([]);

  // Initialize or update animation values when data changes
  useEffect(() => {
    animatedValues.current = data.map((_, i) => ({
      width: new Animated.Value(i === activeIndex ? ACTIVE_WIDTH : DOT_SIZE),
      colorValue: new Animated.Value(i === activeIndex ? 1 : 0),
    }));
  }, [activeIndex, data]);

  // Animate when activeIndex changes
  useEffect(() => {
    animatedValues.current.forEach((anim, index) => {
      const isActive = index === activeIndex;

      Animated.parallel([
        Animated.timing(anim.width, {
          toValue: isActive ? ACTIVE_WIDTH : DOT_SIZE,
          duration: ANIMATION_DURATION,
          useNativeDriver: false, // Required for width and backgroundColor
        }),
        Animated.timing(anim.colorValue, {
          toValue: isActive ? 1 : 0,
          duration: ANIMATION_DURATION,
          useNativeDriver: false,
        }),
      ]).start();
    });
  }, [activeIndex]);

  return (
    <View style={styles.container}>
      {animatedValues.current.map((anim, index) => {
        const backgroundColor = anim.colorValue.interpolate({
          inputRange: [0, 1],
          outputRange: [INACTIVE_COLOR, ACTIVE_COLOR],
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                width: anim.width,
                backgroundColor,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    marginHorizontal: 5,
  },
});
