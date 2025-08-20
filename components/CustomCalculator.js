/* eslint-disable react-native/no-inline-styles */
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { MainWrapper } from './mainWrapper/MainWrapper';
import { themeSelector } from '../redux/selector/theme/themeSelector';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

const CustomCalculator = ({onClose}) => {
  const themeMode = useSelector(themeSelector);
  const isDark = themeMode === 'dark';

  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');

  const handlePress = (value) => {
    if (value === 'C') {
      setExpression('');
      setResult('');
      return;
    }

    if (value === '()') {
      // Count existing open parentheses that haven't been closed
      const openParens = (expression.match(/\(/g) || []).length;
      const closeParens = (expression.match(/\)/g) || []).length;

      // If there are no parentheses or all have been closed, add an opening one
      if (openParens <= closeParens) {
        // If the last character is a number or closing parenthesis, add multiplication
        const lastChar = expression.slice(-1);
        if (/[\d)]/.test(lastChar)) {
          setExpression(prev => prev + '×(');
        } else {
          setExpression(prev => prev + '(');
        }
      }
      // Otherwise add a closing one
      else {
        setExpression(prev => prev + ')');
      }
      return;
    }

    if (value === '=') {
      try {
        let sanitizedExp = expression
          .replace(/÷/g, '/')
          .replace(/×/g, '*');
        // Check for balanced parentheses
        const openParens = (sanitizedExp.match(/\(/g) || []).length;
        const closeParens = (sanitizedExp.match(/\)/g) || []).length;

        if (openParens !== closeParens) {
          setResult('Error: Unbalanced parentheses');
          return;
        }

        // eslint-disable-next-line no-eval
        const evalResult = eval(sanitizedExp);
        setResult(evalResult.toString());
      } catch (error) {
        setResult('Error');
      }
      return;
    }

    setExpression((prev) => prev + value);
  };

  return (
    <MainWrapper style={styles.main} isDark={isDark}>
      {/* Display */}
      <View
        style={{
          backgroundColor: isDark ? '#1a1d21' : '#d9e1ea',
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
        }}
      >
        <Text
          style={{
            marginVertical: 16,
            textAlign: 'center',
            fontFamily: 'Lexend-Medium',
            fontSize: 16,
            color: isDark ? '#f5f5f5' : '#000',
          }}
        >
          Calculator
        </Text>

        <View style={{ flexDirection: 'column', alignItems: 'flex-end', padding: 16, gap: 6 }}>
          <Text
            style={{
              fontFamily: 'Lexend-Medium',
              fontSize: 18,
              color: isDark ? '#9ca3af' : '#82888f',
            }}
          >
            {expression || '0'}
          </Text>
          <Text
            style={{
              fontFamily: 'Lexend-SemiBold',
              fontSize: 42,
              color: isDark ? '#f5f5f5' : '#303533',
            }}
          >
            {result || '0'}
          </Text>
        </View>
        <View style={{ position: 'absolute', top: 8, right: 8 }}>
          <TouchableOpacity onPress={onClose}>
            <Image source={isDark ? require('../assets/icons/close_dark.png') : require('../assets/icons/close.png')} style={{ height: 36, width: 36 }} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Buttons */}
      <View
        style={{
          backgroundColor: isDark ? '#111315' : '#f5f7f9',
          overflow: 'hidden',
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          padding: 12,
          gap: 12,
        }}
      >
        {buttons.map((elem, index) => {
          const isOperator = ['÷', '×', '+', '-', '%', '()'].includes(elem);
          const isEqual = elem === '=';
          return (
            <TouchableOpacity
              key={index}
              onPress={() => handlePress(elem)}
              style={{
                width: width / 4 - 16,
                backgroundColor: isEqual
                  ? '#33aaa4'
                  : isOperator
                    ? (isDark ? '#1f2937' : 'transparent')
                    : (isDark ? '#1f2937' : 'transparent'),
                borderRadius: 16,
                height: width / 4 - 24,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontFamily: 'Lexend-Regular',
                  fontSize: 24,
                  color: isEqual
                    ? '#fff'
                    : isDark
                      ? '#f5f5f5'
                      : '#252534',
                }}
              >
                {elem}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </MainWrapper>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
});

const buttons = [
  'C', '()', '%', '÷',
  '1', '2', '3', '×',
  '4', '5', '6', '+',
  '7', '8', '9', '-',
  '.', '0', '000', '=',
];

export default CustomCalculator;
