import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import Svg, { Rect, Defs, Mask } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const INITIAL_X = 36;
const INITIAL_Y = 100;
const MIN_WIDTH = 160;
const MIN_HEIGHT = 5;
const BORDER_LENGTH = 36;
const BORDER_WIDTH = 6;
const SIDE_MARKER_HIDE_THRESHOLD = 50;

const OverlayMask = ({ setFrameLayout, initialWidth, initialHeight, initialY,screenOrientation  }) => {
  const [cutoutPosition, setCutoutPosition] = useState({
    x: 36,
    y: initialY || 100,
  });
  const [frameSize, setFrameSize] = useState({
    width: initialWidth || Dimensions.get('window').width - 72,
    height: initialHeight || 320,
  });
  useEffect(() => {
    // Adjust frame when orientation changes
    const { width, height } = Dimensions.get('window');
    const isPortrait = screenOrientation === 'PORTRAIT';

    const newLayout = {
      x: 36,
      width: (isPortrait ? width : height) - 72,
      height: isPortrait ? 320 : 200,
      y: isPortrait ? 100 : 50,
    };

    setFrameSize({ width: newLayout.width, height: newLayout.height });
    setCutoutPosition({ x: newLayout.x, y: newLayout.y });
    setFrameLayout(newLayout);
  }, [screenOrientation]);

  const cutoutPositionRef = useRef(cutoutPosition);
  const frameSizeRef = useRef(frameSize);

  useEffect(() => {
    cutoutPositionRef.current = cutoutPosition;
  }, [cutoutPosition]);

  useEffect(() => {
    frameSizeRef.current = frameSize;
  }, [frameSize]);

  const pan = useRef(new Animated.ValueXY({
    x: cutoutPosition.x,
    y: cutoutPosition.y,
  })).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({ x: pan.x._value, y: pan.y._value });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: (_, gesture) => {
        let newX = pan.x._offset + gesture.dx;
        let newY = pan.y._offset + gesture.dy;

        newX = Math.max(0, Math.min(newX, SCREEN_WIDTH - frameSizeRef.current.width));
        newY = Math.max(0, Math.min(newY, SCREEN_HEIGHT - frameSizeRef.current.height));

        setCutoutPosition({ x: newX, y: newY });
        pan.x.setValue(newX - pan.x._offset);
        pan.y.setValue(newY - pan.y._offset);
      },
      onPanResponderRelease: () => {
        pan.flattenOffset();
        updateFrameLayout({
          x: pan.x._value,
          y: pan.y._value,
          width: frameSizeRef.current.width,
          height: frameSizeRef.current.height,
        });
      },
    })
  ).current;

  const updateFrameLayout = (layout) => {
    setFrameLayout?.(layout);
    setCutoutPosition({ x: layout.x, y: layout.y });
    setFrameSize({ width: layout.width, height: layout.height });
  };

  const resizeResponder = useCallback((side) =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, { dx, dy }) => {
        let newWidth = frameSizeRef.current.width;
        let newHeight = frameSizeRef.current.height;
        let newX = cutoutPositionRef.current.x;
        let newY = cutoutPositionRef.current.y;

        switch (side) {
          case 'topLeft':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width - dx);
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height - dy);
            newX = Math.max(0, Math.min(newX + dx, SCREEN_WIDTH - newWidth));
            newY = Math.max(0, Math.min(newY + dy, SCREEN_HEIGHT - newHeight));
            break;
          case 'topRight':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width + dx);
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height - dy);
            newX = Math.max(0, Math.min(newX, SCREEN_WIDTH - newWidth));
            newY = Math.max(0, Math.min(newY + dy, SCREEN_HEIGHT - newHeight));
            break;
          case 'bottomLeft':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width - dx);
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height + dy);
            newX = Math.max(0, Math.min(newX + dx, SCREEN_WIDTH - newWidth));
            newY = Math.max(0, Math.min(newY, SCREEN_HEIGHT - newHeight));
            break;
          case 'bottomRight':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width + dx);
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height + dy);
            newX = Math.max(0, Math.min(newX, SCREEN_WIDTH - newWidth));
            newY = Math.max(0, Math.min(newY, SCREEN_HEIGHT - newHeight));
            break;
          case 'top':
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height - dy);
            newY = Math.max(0, Math.min(newY + dy, SCREEN_HEIGHT - newHeight));
            break;
          case 'bottom':
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height + dy);
            newY = Math.max(0, Math.min(newY, SCREEN_HEIGHT - newHeight));
            break;
          case 'left':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width - dx);
            newX = Math.max(0, Math.min(newX + dx, SCREEN_WIDTH - newWidth));
            break;
          case 'right':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width + dx);
            newX = Math.max(0, Math.min(newX, SCREEN_WIDTH - newWidth));
            break;
        }

        setFrameSize({ width: newWidth, height: newHeight });
        setCutoutPosition({ x: newX, y: newY });
        pan.setValue({ x: newX, y: newY });
      },
      onPanResponderRelease: () => {
        updateFrameLayout({
          x: cutoutPositionRef.current.x,
          y: cutoutPositionRef.current.y,
          width: frameSizeRef.current.width,
          height: frameSizeRef.current.height,
        });
      },
    }), []);

  const renderCorner = useCallback((corner, style) => (
    <View {...resizeResponder(corner).panHandlers} style={[styles.corner, style]} />
  ), [resizeResponder]);

  const renderSideMarker = useCallback((side, style) => {
    if (frameSize.height <= SIDE_MARKER_HIDE_THRESHOLD) { return null; }

    // Adjust marker size based on frame height
    const markerSize = Math.min(64, frameSize.height * 0.5);
    const markerOffset = -markerSize / 2;

    const markerStyle = {
      ...styles.sideMarker,
      ...style,
    };

    // Adjust vertical markers (left/right)
    if (side === 'left' || side === 'right') {
      markerStyle.height = markerSize;
      markerStyle.marginTop = markerOffset;
    }

    return (
      <View {...resizeResponder(side).panHandlers} style={markerStyle} />
    );
  }, [resizeResponder, frameSize.height]);

  const frameStyle = useMemo(() => [
    styles.frame,
    {
      width: frameSize.width,
      height: frameSize.height,
      transform: pan.getTranslateTransform(),
    },
  ], [frameSize.width, frameSize.height, pan]);

  return (
    <View style={styles.container}>
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <Mask id="mask">
            <Rect width="100%" height="100%" fill="white" />
            <Rect
              x={cutoutPosition.x}
              y={cutoutPosition.y}
              width={frameSize.width}
              height={frameSize.height}
              fill="black"
              rx={12}
              ry={12}
            />
          </Mask>
        </Defs>
        <Rect
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.65)"
          mask="url(#mask)"
        />
      </Svg>

      <Animated.View
        {...panResponder.panHandlers}
        style={frameStyle}
      >
        {renderCorner('topLeft', styles.topLeftCorner)}
        {renderCorner('topRight', styles.topRightCorner)}
        {renderCorner('bottomLeft', styles.bottomLeftCorner)}
        {renderCorner('bottomRight', styles.bottomRightCorner)}

        {frameSize.height > SIDE_MARKER_HIDE_THRESHOLD && (
          <>
            {renderSideMarker('top', styles.topMarker)}
            {renderSideMarker('bottom', styles.bottomMarker)}
            {renderSideMarker('left', styles.leftMarker)}
            {renderSideMarker('right', styles.rightMarker)}
          </>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  frame: {
    position: 'absolute',
  },
  corner: {
    position: 'absolute',
    width: BORDER_LENGTH,
    height: BORDER_LENGTH,
    borderColor: '#FF6C0A',
  },
  topLeftCorner: {
    top: 0,
    left: 0,
    borderTopWidth: BORDER_WIDTH,
    borderLeftWidth: BORDER_WIDTH,
    borderTopLeftRadius: 12,
  },
  topRightCorner: {
    top: 0,
    right: 0,
    borderTopWidth: BORDER_WIDTH,
    borderRightWidth: BORDER_WIDTH,
    borderTopRightRadius: 12,
  },
  bottomLeftCorner: {
    bottom: 0,
    left: 0,
    borderBottomWidth: BORDER_WIDTH,
    borderLeftWidth: BORDER_WIDTH,
    borderBottomLeftRadius: 12,
  },
  bottomRightCorner: {
    bottom: 0,
    right: 0,
    borderBottomWidth: BORDER_WIDTH,
    borderRightWidth: BORDER_WIDTH,
    borderBottomRightRadius: 12,
  },
  sideMarker: {
    position: 'absolute',
    backgroundColor: '#FF6C0A',
    opacity: 1,
  },
  topMarker: {
    top: 0,
    left: '50%',
    marginLeft: -32,
    width: 64,
    height: 6,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  bottomMarker: {
    bottom: 0,
    left: '50%',
    marginLeft: -32,
    width: 64,
    height: 6,
    borderTopRightRadius: 12,
    borderTopLeftRadius: 12,
  },
  leftMarker: {
    left: 0,
    top: '50%',
    width: 6,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  rightMarker: {
    right: 0,
    top: '50%',
    width: 6,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
});

export default React.memo(OverlayMask);
