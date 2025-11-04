// components/MessageBox.js

import React, { useState } from 'react';
import { Image, Modal, Platform, TextInput, TouchableOpacity, View } from 'react-native';
import ImageCropPicker from 'react-native-image-crop-picker';
import { useSelector } from 'react-redux';
import { authSelector } from '../redux/selector/authSelector';
import { themeSelector } from '../redux/selector/theme/themeSelector';
import { responsiveStyleWrapper } from './responsive/responsiveStyleWrapper';
import axiosClient from '../api/axiosClient';
import { useChat } from './ChatContext';
import Calculator from './CustomCalculator';

export const MessageBox = ({ navigation, onSend, isOnlyChat }) => {
  const themeMode = useSelector(themeSelector);
  const isDark = themeMode === 'dark';
  const authData = useSelector(authSelector);
  const [value, setValue] = useState('');
  const [isFocus, setIsFocus] = useState(false);
  const { onAsk, isAnswerLoading } = useChat();
  const [showCalculator, setShowCalculator] = useState(false);

  const openGallery = () => {
    ImageCropPicker.openPicker({
      mediaType: 'photo',
      cropping: false,
      compressImageQuality:0.5,
    })
      .then(image => {
        const imagePath = Platform.OS === 'android' ? image.path : image.sourceURL || image.path;
        if (!isOnlyChat) {
          navigation?.navigate('chats', {
            initialMessage: 'Solve this problem for me',
            initialImage: imagePath,
            contentType: 'image',
          });
        } else {
          onAsk('Solve this problem for me', imagePath, 'image');
        }
      })
      .catch(error => {
        if (error.code !== 'E_PICKER_CANCELLED') {
          // handle error if needed
        }
      });
  };

  const handleSend = () => {
    if (!isOnlyChat) {
      if (value.trim()) {
        if (authData?.data?.data?.accessToken) {
          axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
        }
        navigation?.navigate('chats', { initialMessage: value });
        setValue('');
      }
    } else {
      onAsk(value, null, null);
      setValue('');
    }
  };
  return (
    <View style={[styles.inputMain, isDark && styles.inputMainDark]}>
      <Modal
        visible={showCalculator}
        transparent={false}
        animationType="slide"
        onRequestClose={() => { setShowCalculator(false); }}
      >
        <Calculator
          onResult={(result) => {
            // setValue(result);
            setShowCalculator(false);
          }}
          isDark={isDark}
          onClose={() => setShowCalculator(false)}
        />
      </Modal>
      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.inputBox, isDark && styles.inputBoxDark]}
          placeholder="Ask me anything....."
          placeholderTextColor={isDark ? '#919198' : 'rgba(37, 37, 56, 0.5)'}
          onFocus={() => {setIsFocus(true)}}
          onBlur={() => setIsFocus(false)}
          returnKeyType="send"
          value={value}
          multiline
          onChangeText={setValue}
          onSubmitEditing={handleSend}
          scrollEnabled
        />
        <View style={styles.inputButtonContainer}>
          <TouchableOpacity onPress={openGallery}>
            <Image
              source={
                isDark
                  ? require('../assets/icons/galary_dark.png')
                  : require('../assets/icons/galary.png')
              }
              style={styles.inputButtonIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {isFocus && value?.length > 0 ? (
            <TouchableOpacity onPress={handleSend} disabled={isAnswerLoading}>
              <Image
                source={require('../assets/icons/send.png')}
                style={[styles.inputButtonIcon, styles.inputButtonIconSend]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setShowCalculator(false)}>
              <Image
                source={
                  isDark
                    ? require('../assets/icons/send.png')
                    : require('../assets/icons/send.png')
                }
                //style={styles.inputButtonIcon}
                style={[styles.inputButtonIcon, styles.inputButtonIconSend]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = responsiveStyleWrapper({
  coinImage: { height: 15, width: 15 },
  scrollViewContainer: {
    flexGrow: 1,
  },
  flexFullAndBetween: {
    flex: 1,
    justifyContent: 'space-between',
  },
  main: {
    justifyContent: 'flex-start',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 16,
  },
  logOutButton: {
    borderWidth: 1, borderColor: 'rgba(165, 165, 165, 0.25)', height: 34, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 6, backgroundColor: '#FF7F23', paddingHorizontal: 12, justifyContent: 'center',
  },
  logOutButtonDark: {
    backgroundColor: '#2F2F3F',
  },
  logOutIcon: {
    transform: [{ rotate: '180deg' }],
  },
  langAndCoinContainer: {
    flexDirection: 'row', justifyContent: 'flex-end', gap: 16,
  },
  langButton: {
    borderWidth: 1, borderColor: 'rgba(165, 165, 165, 0.25)', height: 34, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 17.48, width: 45, justifyContent: 'center',
  },
  langText: {
    color: '#252538', fontFamily: 'Lexend-Light', fontSize: 12,
  },
  langTextDark: {
    color: '#F2F2F2',
  },
  coinButton: {
    borderWidth: 1, borderColor: 'rgba(165, 165, 165, 0.25)', height: 34, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 17.48, width: 68, justifyContent: 'center',
  },
  container: {
    marginTop: 16,
  },
  welcomeText: {
    fontFamily: 'Lexend-Medium', fontSize: 15, color: '#292929', textAlign: 'center',
  },
  helpTextContainer: {
    marginTop: 6, maxWidth: '75%', margin: 'auto',
  },
  helpText: {
    fontFamily: 'Lexend-SemiBold', fontSize: 24, color: '#252538', textAlign: 'center',
  },
  scanMain: {
    justifyContent: 'center', alignItems: 'center', marginTop: 24,
  },
  scanContainer: {
    backgroundColor: '#FF7F23',
    padding: 21.5,
    borderRadius: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanContainerDark: {
    backgroundColor: '#FF9446',
  },
  scanImg: {
    height: 50,
    width: 50,
    resizeMode: 'contain',
  },
  scanHereText: {
    fontFamily: 'Lexend-Medium', fontSize: 15, color: '#252538', textAlign: 'center', marginTop: 16,
  },
  textWhite: {
    color: '#FFFFFF',
  },
  orText: {
    fontFamily: 'Montserrat-Regular', fontSize: 14, color: '#595963', textAlign: 'center', marginTop: 12, marginBottom: 24,
  },
  subjectContainer: {
    flexDirection: 'row', justifyContent: 'center', gap: 12, flexWrap: 'wrap',
    marginBottom: 16,
  },
  subjectChip: {
    shadowColor: '#ccc',
    elevation: 8,
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 17,
    borderRadius: 17.48,
    borderWidth: 1,
    borderColor: '#fff',
  },
  subjectChipDark: {
    shadowColor: '#b3b3b3',
    elevation: 6,
    backgroundColor: '#2F2F3F',
    borderColor: 'rgba(165, 165, 165, 0.25)',
    borderWidth: 1,
  },
  subjectChipText: {
    fontFamily: 'Lexend-Light',
    fontSize: 13.5,
    color: '#292929',
    lineHeight: 18,
  },
  subjectChipTextDark: {
    color: '#F2F2F2',
  },
  inputMain: {
    marginBottom: 100,
    padding: 20,
    backgroundColor: '#fff',
    //paddingBottom:100
  },
  inputMainDark: {
    backgroundColor: '#2F2F3F',
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: 'rgba(165, 165, 165, 0.25)',
    flexDirection: 'row',
    borderRadius: 8,
    overflow: 'hidden',
  },
  mb24: {
    marginBottom: 24,
  },
  mb0: {
    marginBottom: 0,
  },
  inputBox: {
    paddingHorizontal: 16,
    width: '80%',
    minHeight: 46,          // default height
    maxHeight: 150,         // prevent unlimited growth (optional)
    color: '#000',
  },
  inputBoxDark: {
    color: '#f2f2f2',
  },
  inputButtonContainer: {
    flexDirection: 'row',
    gap: 8,
    width: '20%',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingBottom:12,
  },
  inputButtonIcon: {
    width: 24, height: 22,
  },
  inputButtonIconSend: {
    tintColor: '#FF7F23',
  },
  bottomBarContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.29,
    shadowRadius: 4.65,
    elevation: 12,
    backgroundColor: 'white',
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center',
  },
  bottomBarContainerDark: {
    backgroundColor: '#2F2F3F',
  },
});
