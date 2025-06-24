import React, { useRef, useState, useEffect } from 'react';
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

const OverlayMask = ({ setFrameLayout }) => {
  const [cutoutPosition, setCutoutPosition] = useState({ x: INITIAL_X, y: INITIAL_Y });
  const [frameSize, setFrameSize] = useState({
    width: SCREEN_WIDTH - 72,
    height: 320,
  });

  // Refs to keep latest values accessible synchronously
  const cutoutPositionRef = useRef(cutoutPosition);
  const frameSizeRef = useRef(frameSize);

  // Sync refs with state when they change
  useEffect(() => {
    cutoutPositionRef.current = cutoutPosition;
  }, [cutoutPosition]);

  useEffect(() => {
    frameSizeRef.current = frameSize;
  }, [frameSize]);

  const pan = useRef(new Animated.ValueXY({ x: INITIAL_X, y: INITIAL_Y })).current;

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
        setFrameLayout?.({
          x: pan.x._value,
          y: pan.y._value,
          width: frameSizeRef.current.width,
          height: frameSizeRef.current.height,
        });
      },
    })
  ).current;

  const resizeResponder = (side) =>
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
            newX += dx;
            newY += dy;
            break;
          case 'topRight':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width + dx);
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height - dy);
            newY += dy;
            break;
          case 'bottomLeft':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width - dx);
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height + dy);
            newX += dx;
            break;
          case 'bottomRight':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width + dx);
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height + dy);
            break;
          case 'top':
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height - dy);
            newY += dy;
            break;
          case 'bottom':
            newHeight = Math.max(MIN_HEIGHT, frameSizeRef.current.height + dy);
            break;
          case 'left':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width - dx);
            newX += dx;
            break;
          case 'right':
            newWidth = Math.max(MIN_WIDTH, frameSizeRef.current.width + dx);
            break;
        }

        setFrameSize({ width: newWidth, height: newHeight });
        setCutoutPosition({ x: newX, y: newY });
        pan.setValue({ x: newX - pan.x._offset, y: newY - pan.y._offset });
      },
      onPanResponderRelease: () => {
        // Call setFrameLayout with latest values on resize end
        setFrameLayout?.({
          x: cutoutPositionRef.current.x,
          y: cutoutPositionRef.current.y,
          width: frameSizeRef.current.width,
          height: frameSizeRef.current.height,
        });
      },
    });

    useEffect(()=>{
      console.log(frameSize);
    },[frameSize]);

  const renderCorner = (corner, style) => (
    <View {...resizeResponder(corner).panHandlers} style={[styles.corner, style]} />
  );

  const renderSideMarker = (side, style) => (
    <View {...resizeResponder(side).panHandlers} style={[styles.sideMarker, style]} />
  );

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
        style={[
          styles.frame,
          {
            width: frameSize.width,
            height: frameSize.height,
            transform: pan.getTranslateTransform(),
          },
        ]}
      >
        {/* Corner Handles */}
        {renderCorner('topLeft', styles.topLeftCorner)}
        {renderCorner('topRight', styles.topRightCorner)}
        {renderCorner('bottomLeft', styles.bottomLeftCorner)}
        {renderCorner('bottomRight', styles.bottomRightCorner)}

        {/* Side Resize Handles */}
        {renderSideMarker('top', styles.topMarker)}
        {renderSideMarker('bottom', styles.bottomMarker)}
        {frameSize.height > 50 ? renderSideMarker('left', styles.leftMarker) : null}
        {frameSize.height > 50 ? renderSideMarker('right', styles.rightMarker) : null}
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
    marginTop: -32,
    width: 6,
    height: 64,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  rightMarker: {
    right: 0,
    top: '50%',
    marginTop: -32,
    width: 6,
    height: 64,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
});

export default OverlayMask;
