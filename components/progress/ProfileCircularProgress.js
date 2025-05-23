import React from "react";
import { View } from "react-native";
import { Svg, Circle, Text as SVGText } from 'react-native-svg';

const CustomProfileCompletionStepper = ({
  size = 24,
  strokeWidth = 3,
  progressPercent = 0,
  bgColor = "#FFF6E7", // Inactive color (matches your design)
  pgColor = "#4793FF", // Active progress color
  textColor = "#FFF",   // Text color (white to match your banner)
  showText = true,
  textSize = 8
}) => {
  const radius = (size - strokeWidth) / 2;
  const circum = radius * 2 * Math.PI;
  const svgProgress = 100 - progressPercent;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {/* Background Circle (inactive progress) */}
        <Circle 
          stroke={bgColor}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        
        {/* Progress Circle (active progress) */}
        <Circle 
          stroke={pgColor}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeDasharray={`${circum} ${circum}`}
          strokeDashoffset={radius * Math.PI * 2 * (svgProgress/100)}
          strokeLinecap="round"
          transform={`rotate(-90, ${size/2}, ${size/2})`}
          strokeWidth={strokeWidth}
        />

        {/* Text - only shown if showText is true */}
        {showText && (
          <SVGText
            fontSize={textSize}
            x={size / 2}
            y={size / 2 + (textSize / 3)} // Better vertical alignment
            textAnchor="middle"
            fill={textColor}
            fontWeight="bold"
          >
            {`${progressPercent}%`}
          </SVGText>
        )}
      </Svg>
    </View>
  );
};

export default CustomProfileCompletionStepper;