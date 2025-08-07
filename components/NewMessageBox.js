
import React, { useState } from 'react';
import {
    View,
    TextInput,
    TouchableOpacity,
    Image,
    Platform,
    StyleSheet,
} from 'react-native';
import ImageCropPicker from 'react-native-image-crop-picker';
import { useSelector } from 'react-redux';
import { themeSelector } from '../redux/selector/theme/themeSelector';
import { useChat } from './ChatContext';

export const NewMessageBox = ({ onSend }) => {
    const [inputMsg, setInputMsg] = useState('');
    const [isFocus, setIsFocus] = useState(false);
    const themeMode = useSelector(themeSelector);
    const { onAsk } = useChat();
    const isDark = themeMode === 'dark';

    const handleSend = () => {
        const trimmedMsg = inputMsg.trim();
        if (trimmedMsg.length === 0) { return; }

        if (onAsk) {
            onAsk({
                message: trimmedMsg,
                image: null,
                contentType: 'text',
            });
        }

        setInputMsg('');
    };

    const openGallery = () => {
        ImageCropPicker.openPicker({
            mediaType: 'photo',
            cropping: false,
        })
            .then(image => {
                const imagePath = Platform.OS === 'android' ? image.path : image.sourceURL || image.path;

                onSend({
                    message: 'Solve this problem for me',
                    image: imagePath,
                    contentType: 'image',
                });
            })
            .catch(error => {
                if (error.code !== 'E_PICKER_CANCELLED') {
                    //console.error('Image picker error:', error);
                }
            });
    };

    return (
        <View style={[styles.inputMain, isDark && styles.inputMainDark]}>
            <View style={styles.inputContainer}>
                <TextInput
                    style={[styles.inputBox, isDark && styles.inputBoxDark]}
                    placeholder="Ask me anything....."
                    placeholderTextColor={isDark ? '#919198' : 'rgba(37, 37, 56, 0.5)'}
                    onFocus={() => setIsFocus(true)}
                    onBlur={() => setIsFocus(false)}
                    returnKeyType="send"
                    multiline
                    value={inputMsg}
                    onChangeText={setInputMsg}
                    onSubmitEditing={handleSend}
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

                    {isFocus && inputMsg.length > 0 ? (
                        <TouchableOpacity onPress={handleSend}>
                            <Image
                                source={require('../assets/icons/send.png')}
                                style={[styles.inputButtonIcon, styles.inputButtonIconSend]}
                                resizeMode="contain"
                            />
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity disabled>
                            <Image
                                source={
                                    isDark
                                        ? require('../assets/icons/calculator_dark.png')
                                        : require('../assets/icons/calculator.png')
                                }
                                style={styles.inputButtonIcon}
                                resizeMode="contain"
                            />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    inputMain: {
        padding: 12,
        backgroundColor: '#fff',
    },
    inputMainDark: {
        backgroundColor: '#1e1e1e',
    },
    inputContainer: {
        flexDirection: 'row',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 8,
        backgroundColor: '#f0f0f0',
        alignItems: 'flex-end',
    },
    inputBox: {
        flex: 1,
        fontSize: 16,
        maxHeight: 100,
        paddingVertical: 4,
        color: '#000',
    },
    inputBoxDark: {
        color: '#fff',
    },
    inputButtonContainer: {
        flexDirection: 'row',
        marginLeft: 8,
        alignItems: 'center',
    },
    inputButtonIcon: {
        width: 24,
        height: 24,
        marginLeft: 8,
    },
    inputButtonIconSend: {
        tintColor: '#007bff',
    },
});
