import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const ScannerFrame = () => {
  return (
    <View style={styles.scannerContainer}>
      {/* Corners */}
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />

      {/* Middle Borders */}
      <View style={[styles.edge, styles.middleTop]} />
      <View style={[styles.edge, styles.middleBottom]} />
      <View style={[styles.edge, styles.middleLeft]} />
      <View style={[styles.edge, styles.middleRight]} />
    </View>
  );
};

const BORDER_COLOR = '#FF6C0A';
const BORDER_THICKNESS = 6;
const CORNER_LENGTH = 36;
const EDGE_LENGTH = 64;

const styles = StyleSheet.create({
  scannerContainer: {
    width: width - 72,
    height: 320,
    alignSelf: 'center',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: CORNER_LENGTH,
    height: CORNER_LENGTH,
    borderColor: BORDER_COLOR,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: BORDER_THICKNESS,
    borderLeftWidth: BORDER_THICKNESS,
    borderTopLeftRadius: 12,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: BORDER_THICKNESS,
    borderRightWidth: BORDER_THICKNESS,
    borderTopRightRadius: 16,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: BORDER_THICKNESS,
    borderLeftWidth: BORDER_THICKNESS,
    borderBottomLeftRadius: 16,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: BORDER_THICKNESS,
    borderRightWidth: BORDER_THICKNESS,
    borderBottomRightRadius: 16,
  },
  edge: {
    position: 'absolute',
    backgroundColor: BORDER_COLOR,
  },
  middleTop: {
    top: 0,
    left: '50%',
    marginLeft: -EDGE_LENGTH / 2,
    width: EDGE_LENGTH,
    height: BORDER_THICKNESS,
    borderBottomLeftRadius:12,
    borderBottomRightRadius:12,
  },
  middleBottom: {
    bottom: 0,
    left: '50%',
    marginLeft: -EDGE_LENGTH / 2,
    width: EDGE_LENGTH,
    height: BORDER_THICKNESS,
    borderTopRightRadius:12,
    borderTopLeftRadius:12,
  },
  middleLeft: {
    left: 0,
    top: '50%',
    marginTop: -EDGE_LENGTH / 2,
    width: BORDER_THICKNESS,
    height: EDGE_LENGTH,
    borderTopRightRadius:12,
    borderBottomRightRadius:12,
  },
  middleRight: {
    right: 0,
    top: '50%',
    marginTop: -EDGE_LENGTH / 2,
    width: BORDER_THICKNESS,
    height: EDGE_LENGTH,
    borderRadius: 2,
    borderTopLeftRadius:12,
    borderBottomLeftRadius:12,
  },
});

export default ScannerFrame;
