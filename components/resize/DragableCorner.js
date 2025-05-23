import React, { useRef, useState } from 'react';
import { Animated, PanResponder, View } from 'react-native';

export const DragableCorner = () => {
  const [initialHeight, setInitialHeight] = useState(100);
  const lastHeight = useRef(initialHeight); // Store the last height
  const animatedHeight = useRef(new Animated.Value(initialHeight)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true, // Ensure it captures move gestures
      onPanResponderMove: (_, gestureState) => {
        // Update animated height based on the last height and the change in y-direction
        const newHeight = lastHeight.current + gestureState.dy;
        animatedHeight.setValue(newHeight);
      },
      onPanResponderRelease: (_, gestureState) => {
        // Update the last height on release
        const newHeight = lastHeight.current + gestureState.dy;
        lastHeight.current = newHeight;
        setInitialHeight(newHeight); // Optionally update initialHeight if needed
      },
      onPanResponderTerminationRequest: () => false, // Prevent other components from becoming the responder
    })
  ).current;

  return (
    <View style={{ flex: 1, backgroundColor: 'transparent' }}>
      <Animated.View
        style={{ height: animatedHeight, backgroundColor: 'skyblue', flex: 1 }}
      >
        {/* Content */}
      </Animated.View>
      <View style={{ height: 10, backgroundColor: 'blue' }} {...panResponder.panHandlers} />
    </View>
  );
};