import React, { useRef } from 'react';
import { Animated, TouchableOpacity, Text, View } from 'react-native';
import { toggleSwitchStyles } from './ToggleSwitch.styles';

export const ToggleSwitch = ({
  options,
  activeIndex,
  onToggle,
  darkMode = false,
}) => {
  const moveAnimation = useRef(new Animated.Value(activeIndex * 114)).current;

  const animate = (index) => {
    Animated.timing(moveAnimation, {
      toValue: index * 114,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const handleToggle = (index) => {
    onToggle(index);
    animate(index);
  };

  return (
    <View style={toggleSwitchStyles.toggleMain}>
      <View
        style={[
          toggleSwitchStyles.toggleWrapper,
          darkMode
            ? toggleSwitchStyles.toggleWrapper_dark
            : toggleSwitchStyles.toggleWrapper_light,
        ]}
      >
        {options.map((option, index) => (
          <TouchableOpacity
            key={option}
            onPress={() => handleToggle(index)}
            style={toggleSwitchStyles.toggleButton}
          >
            <Text
              style={[
                activeIndex === index
                  ? toggleSwitchStyles.toggleButton_active
                  : toggleSwitchStyles.toggleButton_inactive,
                darkMode
                  ? activeIndex === index
                    ? toggleSwitchStyles.toggleButton_active_dark
                    : toggleSwitchStyles.toggleButton_inactive_dark
                  : activeIndex === index
                  ? toggleSwitchStyles.toggleButton_active_light
                  : toggleSwitchStyles.toggleButton_inactive_light,
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
        <Animated.View
          style={[
            toggleSwitchStyles.toggleButtonAbsoluteView,
            { transform: [{ translateX: moveAnimation }] },
          ]}
        >
          <View
            style={[
              toggleSwitchStyles.toggleButtonAbsoluteBox,
              darkMode
                ? toggleSwitchStyles.toggleButtonAbsoluteBox_dark
                : toggleSwitchStyles.toggleButtonAbsoluteBox_light,
            ]}
          />
        </Animated.View>
      </View>
    </View>
  );
};
