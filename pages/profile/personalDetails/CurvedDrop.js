import React, { useState, useRef } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const CurvedDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const triggerRef = useRef(null);
  const [triggerLayout, setTriggerLayout] = useState({ 
    x: 0, 
    y: 0, 
    width: 0, 
    height: 0 
  });

  const toggleMenu = () => {
    if (triggerRef.current) {
      triggerRef.current.measureInWindow((x, y, width, height) => {
        setTriggerLayout({ x, y, width, height });
      });
    }

    Animated.timing(fadeAnim, {
      toValue: isOpen ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setIsOpen(!isOpen);
  };

  // Calculate dropdown position
  const dropdownLeft = triggerLayout.x + (triggerLayout.width / 2) - 100;
  const dropdownTop = triggerLayout.y + triggerLayout.height + 8;
  const arrowLeft = 100 - 8; // Center of dropdown (100) minus half arrow width (8)

  return (
    <View style={styles.container}>
      {/* Trigger Button */}
      <TouchableOpacity
        ref={triggerRef}
        onPress={toggleMenu}
        style={styles.triggerButton}
        onLayout={() => {
          if (triggerRef.current) {
            triggerRef.current.measureInWindow((x, y, width, height) => {
              setTriggerLayout({ x, y, width, height });
            });
          }
        }}
      >
        <Text style={styles.triggerText}>Menu</Text>
      </TouchableOpacity>

      {/* Dropdown with SVG Arrow */}
      {isOpen && (
        <Animated.View
          style={[
            styles.dropdownContainer,
            {
              opacity: fadeAnim,
              left: dropdownLeft,
              top: dropdownTop,
            }
          ]}
        >
          {/* SVG Arrow */}
          <View style={[styles.arrowContainer, { left: arrowLeft }]}>
            <Svg width="16" height="8" viewBox="0 0 16 8">
              <Path 
                d="M0 0 L8 8 L16 0" 
                fill="white" 
                stroke="#e0e0e0"
                strokeWidth="0.5"
              />
            </Svg>
          </View>
          
          {/* Dropdown Menu */}
          <View style={styles.dropdownMenu}>
            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.menuText}>Edit Profile</Text>
            </TouchableOpacity>
            
            <View style={styles.divider} />
            
            <TouchableOpacity style={styles.menuItem}>
              <Text style={[styles.menuText, styles.destructiveText]}>Delete Account</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  triggerButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#6200ee',
    borderRadius: 8,
  },
  triggerText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  dropdownContainer: {
    position: 'absolute',
    width: 200,
    zIndex: 100,
  },
  arrowContainer: {
    position: 'absolute',
    top: -8,
    width: 16,
    height: 8,
    alignItems: 'center',
  },
  dropdownMenu: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  menuItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuText: {
    fontSize: 16,
    color: '#333',
  },
  destructiveText: {
    color: '#ff3b30',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginHorizontal: 8,
  },
});

export default CurvedDropdown;