import { Button, Dimensions, Image, KeyboardAvoidingView, Platform, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View, BackHandler } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Fragment, useEffect, useState, useRef, useCallback } from 'react';
import IonIcon from 'react-native-vector-icons/FontAwesome';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { useDispatch, useSelector } from 'react-redux';
import { aiAskSelector } from '../../redux/selector/aiAskSelector';
import { aiAskActions } from '../../redux/slice/ai/ask/aiAskSlice';
import Toast from 'react-native-toast-message';
import LottieView from 'lottie-react-native';
import { authSelector } from '../../redux/selector/authSelector';
import ImageCropPicker from 'react-native-image-crop-picker';
import { BackButton } from '../../components/button/BackButton';
import ImageView from 'react-native-image-viewing';
import { useFocusEffect } from '@react-navigation/native';
import Markdown from 'react-native-markdown-display';
const { width, height } = Dimensions.get('window');

export const Chat = ({ navigation, setIsLoggedIn, route }) => {
    const { initialMessage, initialImage, type, contentType, userType } = route?.params;
    const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
    const [selectedImageUri, setSelectedImageUri] = useState(null);
    const [isSelected, setIsSelected] = useState('');
    const [initialDisabled, setInitialDisabled] = useState(true);
    const theme = useColorScheme();
    const isDark = theme === 'dark' ? true : false;
    const [isFocus, setIsFocus] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputMsg, setInputMsg] = useState('');
    const dispatch = useDispatch();
    const aiAskData = useSelector(aiAskSelector);
    const [isLoading, setIsLoading] = useState(false);
    const flatListRef = useRef(null);
    const authData = useSelector(authSelector);

    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => handleCustomBackNavigation(navigation);

            const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
            return () => subscription.remove();
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [navigation])
    );

    const handleCustomBackNavigation = () => {
        const routes = navigation.getState()?.routes;
        const currentIndex = navigation.getState()?.index;
        const previousRoute = routes?.[currentIndex - 1];

        if (previousRoute?.name === 'scannedTask') {
            navigation.reset({
                index: 0,
                routes: [{ name: 'root' }],
            });
            return true; // prevent default
        }
        return false; // allow default
    };


    useEffect(() => {
        if (initialMessage || initialImage) {
            setMessages([]);
            if (userType !== 'ai') {
                onAsk(initialMessage, initialImage);
            } else {
                setMessages([{
                    'type': 'ai',
                    'icon': true,
                    'message': initialMessage,
                    'id': Math.random().toString(36).substr(2, 8),
                }]);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dispatch, initialMessage, initialImage, userType]);

    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
            if (messages?.find(e => e?.type === 'ai')) {
                setInitialDisabled(false);
            }
        }
    }, [messages]);

    const onAsk = (msg, img, imageType) => {
        if (inputMsg?.length > 0 || msg?.length > 0 || img) {
            dispatch(aiAskActions?.reset());
            setIsLoading(true);
            setMessages(prev => [...prev, { 'message': inputMsg ? inputMsg?.trim() : msg?.trim(), 'type': 'user', 'img': img ? img : '', 'contentType': imageType ? imageType : contentType }]);
            let attachedFileObj = null;

            if (img instanceof File) {
                console.log('call1');
                attachedFileObj = {
                    name: img.name,
                    type: img.type,
                    uri: URL.createObjectURL(img), // generates a temporary URI for local use
                };

            } else if (typeof img === 'string' && img !== '') {
                console.log('call2');
                const fileName = img.split('/').pop(); // or use URL parsing for more robustness
                const extension = fileName.split('.').pop();
                let mimeType = '';

                // Basic extension-to-MIME type map (can be extended)
                const mimeTypes = {
                    jpg: 'image/jpeg',
                    jpeg: 'image/jpeg',
                    png: 'image/png',
                    gif: 'image/gif',
                    pdf: 'application/pdf',
                    txt: 'text/plain',
                    doc: 'application/msword',
                    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                };

                mimeType = mimeTypes[extension.toLowerCase()] || 'application/octet-stream';

                attachedFileObj = {
                    name: fileName,
                    type: mimeType,
                    uri: img,
                };
            }

            const formData = new FormData();
            formData.append('question', inputMsg ? inputMsg?.trim() : msg?.trim());
            formData.append('attachedFile', attachedFileObj);
            formData.append('type', type);
            dispatch(aiAskActions.ask(formData));
            setInputMsg('');
            console.log('call3');
        }
        // setIsFocus(false);
    };

    useEffect(() => {
        console.log(aiAskData);
        if (isLoading && aiAskData && aiAskData?.data?.status && aiAskData?.data?.message) {
            let answerObj = {
                'type': 'ai',
                'icon': true,
                'message': aiAskData?.data?.message?.answer?.trim(),
                'id': aiAskData?.data?.message?.id,
            };
            setMessages(prev => [...prev, { ...answerObj }]);
            setIsLoading(false);
        }
    }, [aiAskData, isLoading]);

    const renderMessage = ({ item, index }) => {
        return (
            <Fragment key={index}>
                {
                    item?.type === 'user' ?
                        <View style={styles.userContainer}>
                            {
                                item?.message &&
                                <View style={[styles.userMessage, isDark && styles.userMessageDark]}>
                                    {item?.message && <Text style={[styles?.messageText, isDark && styles?.messageTextDark]}>{item?.message}</Text>}
                                </View>
                            }
                            {item?.img ?
                                (item?.img && item?.contentType === 'image') ?
                                    <View style={styles.userMessageImage}>
                                        <TouchableOpacity onPress={() => {
                                            setSelectedImageUri(item?.img);
                                            setIsImageViewerVisible(true);
                                        }}>
                                            {item?.img && <Image source={{ uri: item?.img }} style={styles.userMessageImageBox} />}
                                        </TouchableOpacity>
                                    </View> :
                                    <View style={[styles.userMessage, isDark && styles.userMessageDark]}>
                                        {item?.img && (
                                            <View>
                                                {/* <Image source={require('../../assets/icons/volume.png')} style={{width:12,height:12}} /> */}
                                                <Text style={[styles?.messageText, isDark && styles?.messageTextDark]}>
                                                    File: {item?.img?.split('/').pop()}
                                                </Text>
                                            </View>
                                        )}
                                    </View> : null
                            }
                        </View> :
                        <Fragment>
                            {
                                item?.icon &&
                                <View style={styles?.aiIcoContainer}>
                                    <Image source={require('../../assets/icons/assistant.png')} />
                                    <Text style={[styles?.aiIcoText, isDark && styles.aiIcoTextDark]}>Assistant</Text>
                                </View>
                            }
                            <View style={styles.aiContainer}>
                                {
                                    item?.message &&
                                    <View style={[styles.aiMessage, isDark && styles.aiMessageDark]}>
                                        {item?.message && <Markdown
                                            style={{
                                                body: [
                                                    styles.messageText,
                                                    isDark && styles.aiMessageTextDark,
                                                ],
                                                ...markdownStyles,
                                            }}>{item?.message}</Markdown>}
                                        {
                                            index === messages?.length - 1 &&
                                            <View style={styles?.feedbackContainer}>
                                                <TouchableOpacity>
                                                    <Image source={require('../../assets/icons/like.png')} style={styles?.feebbackIcon} />
                                                </TouchableOpacity>
                                                <View style={styles?.feedbackSeparator} />
                                                <TouchableOpacity>
                                                    <Image source={require('../../assets/icons/dislike.png')} style={styles?.feebbackIcon} />
                                                </TouchableOpacity>
                                                <View style={styles?.feedbackSeparator} />
                                                <TouchableOpacity>
                                                    <Image source={require('../../assets/icons/new-file.png')} style={styles?.feebbackIcon} />
                                                </TouchableOpacity>
                                            </View>
                                        }
                                    </View>
                                }
                                {
                                    item?.img &&
                                    <View style={styles.userMessageImage}>
                                        {item?.img && <Image source={{ uri: item?.img }} style={styles.userMessageImageBox} />}
                                    </View>
                                }
                            </View>
                        </Fragment>
                }
                {
                    (isLoading && index === messages?.length - 1) ?
                        <Fragment>
                            <View style={styles?.aiIcoContainer}>
                                <Image source={require('../../assets/icons/assistant.png')} />
                                <Text style={[styles?.aiIcoText, isDark && styles.aiIcoTextDark]}>Assistant</Text>
                            </View>
                            <View style={styles.aiContainer}>
                                <View style={[styles.aiMessage, isDark && styles.aiMessageDark, { backgroundColor: 'transparent' }]}>
                                    <LottieView
                                        source={isDark ? require('../../assets/lottie/chat_loading.json') : require('../../assets/lottie/chat_loading_light.json')}
                                        autoPlay
                                        loop
                                        duration={1000}
                                        style={{
                                            width: 10,
                                            height: 10,
                                            marginLeft: 16,
                                            transform: [{ scale: 8 }],
                                        }}
                                    />
                                </View>
                            </View>
                        </Fragment>
                        : null
                }
            </Fragment>
        );
    };
    const getLastAIMessage = () => {
        for (let i = messages.length - 1; i >= 0; i--) {
            if (messages[i]?.type === 'ai' && messages[i]?.message) {
                return messages[i]?.message;
            }
        }
        return '';
    };

    const openGallery = () => {
        ImageCropPicker.openPicker({
            mediaType: 'photo',
            cropping: false,
        })
            .then(image => {
                const imagePath = Platform.OS === 'android' ? image.path : image.sourceURL || image.path;
                onAsk('Solve this problem for me', imagePath, 'image');
            })
            .catch(error => {
                if (error.code !== 'E_PICKER_CANCELLED') {
                    console.error('Gallery access error:', error);
                }
            });
    };
    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.headerContainer}>
                <BackButton
                    onPress={() => {
                        const didHandle = handleCustomBackNavigation();
                        if (!didHandle) {
                            navigation.goBack(); // optional fallback
                        }
                    }}
                />
                <View style={[styles.langAndCoinContainer]}>
                    <TouchableOpacity style={[styles.langButton, isDark && styles.logOutButtonDark]}>
                        <Text style={[styles.langText, isDark && styles.langTextDark]}>EN</Text>
                        <Image source={require('../../assets/icons/bottom_arrow.png')} />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.coinButton, isDark && styles.logOutButtonDark]}>
                        <Image style={{ height: 15, width: 15 }} source={require('../../assets/icons/coin.png')} />
                        <Text style={[styles.langText, isDark && styles.langTextDark]}>100</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.flexFullAndBetween}>
                <View style={styles.flexFullAndBetween}>
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderMessage}
                        keyExtractor={(item, index) => index.toString()}
                        contentContainerStyle={styles.messageContainer}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                        onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
                        ListFooterComponent={<View style={{ height: 24 }} />}
                    />
                    <View>
                        <View style={styles?.aiToolsContainer}>
                            <TouchableOpacity disabled={initialDisabled} onPress={() => { onAsk(`${getLastAIMessage()}\n\nExplain it`); }} style={[styles?.aiToolsBox, isDark && styles.aiToolsBoxDark, initialDisabled ? isDark ? styles?.aiToolsBoxDisabledDark : styles?.aiToolsBoxDisabled : isDark ? styles.aiToolsBoxDark : styles?.aiToolsBox]}>
                                <Text style={[styles.aiToolsText, isDark && styles.aiToolsTextDark]}>Explain it</Text>
                            </TouchableOpacity>
                            <TouchableOpacity disabled={initialDisabled} onPress={() => { onAsk(`${getLastAIMessage()}\n\nSolve it`); }} style={[styles?.aiToolsBox, isDark && styles.aiToolsBoxDark, initialDisabled ? isDark ? styles?.aiToolsBoxDisabledDark : styles?.aiToolsBoxDisabled : isDark ? styles.aiToolsBoxDark : styles?.aiToolsBox]}>
                                <Text style={[styles.aiToolsText, isDark && styles.aiToolsTextDark]}>Solve it</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => {
                                    navigation.navigate('scanTask');
                                }} style={[styles?.aiToolsBox, isDark && styles.aiToolsBoxDark]}>
                                <Text style={[styles.aiToolsText, isDark && styles.aiToolsTextDark]}>Re-Scan it</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={[styles.inputMain, isDark && styles.inputMainDark]}>
                            <View style={[styles.inputContainer]}>
                                <TextInput
                                    style={[styles?.inputBox, isDark && styles?.inputBoxDark]}
                                    placeholder="Ask me anything....."
                                    placeholderTextColor={'#595963'}
                                    onFocus={() => setIsFocus(true)}
                                    onBlur={() => setIsFocus(false)}
                                    returnKeyType="send"
                                    value={inputMsg}
                                    onChangeText={(v) => setInputMsg(v)}
                                    onSubmitEditing={onAsk}
                                />
                                <View style={styles?.inputButtonContainer}>
                                    <TouchableOpacity onPress={openGallery}>
                                        <Image
                                            source={require('../../assets/icons/galary.png')}
                                            style={styles.inputButtonIcon}
                                            resizeMode="contain"
                                        />
                                    </TouchableOpacity>

                                    {isFocus && inputMsg?.length > 0 ? (
                                        <TouchableOpacity onPress={onAsk}>
                                            <Image
                                                source={require('../../assets/icons/send.png')}
                                                style={[styles.inputButtonIcon, styles.inputButtonIconSend]}
                                                resizeMode="contain"
                                            />
                                        </TouchableOpacity>
                                    ) : (
                                        <TouchableOpacity>
                                            <Image
                                                source={require('../../assets/icons/calculator.png')}
                                                style={styles.inputButtonIcon}
                                                resizeMode="contain"
                                            />
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        </View>
                    </View>
                </View>
            </View>
            <View style={[styles?.bottomBarContainer, isDark && styles.bottomBarContainerDark]}>
                {
                    DATA?.map((elem, index) => {
                        return (
                            <TouchableOpacity
                                key={index}
                                style={{
                                    width: width / DATA?.length,
                                    height: 80,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: 8,
                                }}
                            >
                                <View style={{ width: 25, height: 25 }}>
                                    <Image
                                        source={elem?.img}
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            resizeMode: 'contain',
                                            transform: [{ scale: isSelected === index ? 1.2 : 1 }],
                                        }}
                                    />
                                </View>
                                <Text style={{ fontFamily: 'Lexend', fontSize: 12, color: '#595963' }}>
                                    {elem?.text}
                                </Text>
                            </TouchableOpacity>
                        );
                    })
                }
            </View>
            <ImageView
                images={[{ uri: selectedImageUri }]}
                imageIndex={0}
                visible={isImageViewerVisible}
                onRequestClose={() => setIsImageViewerVisible(false)}
            />
        </MainWrapper>
    );
};

const DATA = [
    {
        'img': require('../../assets/icons/library.png'),
        'text': 'Library',
    },
    {
        'img': require('../../assets/icons/tools.png'),
        'text': 'Tools',
    },
    {
        'img': require('../../assets/icons/scan_icon_inactive.png'),
        'text': 'Scan & Solve',
    },
    {
        'img': require('../../assets/icons/tutor.png'),
        'text': 'Tutors',
    },
    {
        'img': require('../../assets/icons/profile.png'),
        'text': 'Profile',
    },
];

const styles = StyleSheet.create({
    main: {
        justifyContent: 'flex-start',
        paddingHorizontal: 0,
        paddingVertical: 0,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    flexFullAndBetween: {
        flex: 1,
        justifyContent: 'space-between',
    },
    logOutButton: {
        borderWidth: 1, borderColor: 'rgba(165, 165, 165, 0.25)', height: 34, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 6, backgroundColor: '#FF7F23', paddingHorizontal: 12, justifyContent: 'center',
    },
    logOutButtonDark: {
        backgroundColor: '#2F2F3F',
    },
    inputButtonIconSend: {
        tintColor: '#FF7F23',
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
        color: '#252538', fontFamily: 'Lexend', fontSize: 12,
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
        backgroundColor: '#FF7F23', height: 93, width: 93, borderRadius: '100%', justifyContent: 'center', alignItems: 'center',
    },
    scanImg: {
        height: 50, width: 50,
    },
    scanHereText: {
        fontFamily: 'Lexend-Medium', fontSize: 15, color: '#252538', textAlign: 'center', marginVertical: 16,
    },
    textWhite: {
        color: '#FFFFFF',
    },
    orText: {
        fontFamily: 'Montserrat-Regular', fontSize: 14, color: '#595963', textAlign: 'center', marginTop: 8, marginBottom: 16,
    },
    subjectContainer: {
        flexDirection: 'row', justifyContent: 'center', gap: 10, flexWrap: 'wrap',
        marginBottom: 16,
    },
    subjectChip: {
        shadowColor: '#000',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
        elevation: 2,
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingVertical: 8,
        paddingHorizontal: 17,
        borderRadius: 17.48,
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
    },
    subjectChipDark: {
        backgroundColor: 'rgba(245, 245, 245, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
    },
    subjectChipText: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        color: 'rgba(41, 41, 41, 1)',
    },
    subjectChipTextDark: {
        color: '#F2F2F2',
    },
    inputMain: {
        paddingVertical: 24,
        paddingHorizontal: 16,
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
        height: 46,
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
        alignItems: 'center',
    },
    inputButtonIcon: {
        width: 24, height: 22,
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
    userContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
        gap: 12,
        marginBottom: 12,
    },
    aiIcoContainer: {
        display: 'flex',
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
        marginBottom: 8,
    },
    aiIcoText: {
        fontFamily: 'Lexend-Light',
        fontWeight: '300',
        fontSize: 12,
        color: '#252538',
    },
    aiIcoTextDark: {
        color: '#fff',
    },
    userMessage: {
        backgroundColor: '#F2F2F2',
        borderTopLeftRadius: 17.48,
        borderBottomLeftRadius: 17.48,
        borderBottomRightRadius: 17.48,
        maxWidth: '70%',
        padding: 12,
    },
    userMessageDark: {
        backgroundColor: '#595963',
    },
    messageTextDark: {
        color: '#FFFFFF',
    },
    messageText: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        lineHeight: 18,
        fontWeight: '300',
        color: '#292929',
    },
    userMessageImage: {
        width: '70%',
        borderRadius: 8,
        height: 127,
        backgroundColor: 'white',
        overflow: 'hidden',
        marginBottom: 12,
    },
    userMessageImageBox: {
        borderRadius: 8,
        height: 127,
        width: '100%',
        resizeMode: 'cover',
    },
    aiMessage: {
        backgroundColor: '#FFF6E7',
        borderTopRightRadius: 17.48,
        borderBottomLeftRadius: 17.48,
        borderBottomRightRadius: 17.48,
        maxWidth: '70%',
        padding: 12,
        position: 'relative',
        marginBottom: 12,
    },
    aiMessageDark: {
        backgroundColor: '#FFE1B8',
    },
    aiMessageTextDark: {
        color: '#252538',
    },
    aiContainer: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    messageContainer: {
        display: 'flex',
        flexDirection: 'column',
        padding: 16,
        paddingBottom: 36, // Add extra padding at the bottom
    },
    feedbackContainer: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#FFF6E7',
        position: 'absolute',
        bottom: -32,
        right: 12,
        display: 'flex',
        flexDirection: 'row',
        borderRadius: 120,
        gap: 8,
        paddingVertical: 8,
        paddingHorizontal: 12,
        alignItems: 'center',
    },
    feedbackSeparator: {
        height: 15,
        width: 1,
        backgroundColor: '#C4C4C4',
    },
    feebbackIcon: {
        height: 15,
        width: 15,
    },
    aiToolsContainer: {
        paddingHorizontal: 16,
        flexDirection: 'row',
        gap: 12,
    },
    aiToolsBox: {
        backgroundColor: '#FFF6E7',
        borderWidth: 1,
        borderColor: '#FF7F23',
        paddingHorizontal: 17,
        borderRadius: 120,
        paddingVertical: 8,
        marginVertical: 12,
    },
    aiToolsBoxDisabled: {
        backgroundColor: '#f2f2f2',
        borderColor: '#ccc',
    },
    aiToolsBoxDisabledDark: {
        backgroundColor: '#333',
        borderColor: '#222',
    },
    aiToolsBoxDark: {
        backgroundColor: 'rgba(47, 47, 63, 1)',
        borderColor: 'rgba(165, 165, 165, 0.25)',
        shadowColor: 'rgba(255,255,255,0.1)',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 10,
        elevation: 5,
    },
    aiToolsText: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        color: '#292929',
    },
    aiToolsTextDark: {
        color: '#F2F2F2',
    },
});

const markdownStyles = {
  heading1: {
    fontSize: 28,
    fontFamily:'Lexend-Bold',
    marginBottom: 12,
    color: '#222',
  },
  heading2: {
    fontSize: 24,
    fontFamily:'Lexend-Bold',
    marginBottom: 10,
    color: '#333',
  },
  heading3: {
    fontSize: 20,
    fontFamily:'Lexend-SemiBold',
    marginBottom: 8,
    color: '#444',
  },
  text: {
    fontSize: 14,
    fontFamily:'Lexend-Light',
    color: '#000',
    lineHeight: 20,
  },
  strong: {
    fontFamily:'Lexend-SemiBold',
  },
  em: {
    fontStyle: 'italic',
  },
  blockquote: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderLeftWidth: 4,
    borderLeftColor: '#ccc',
    marginVertical: 8,
  },
  code_inline: {
    backgroundColor: '#eee',
    padding: 4,
    borderRadius: 4,
    fontFamily: 'monospace',
  },
  link: {
    color: '#007AFF',
  },
  list_item: {
    fontFamily:'Lexend-Light',
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  hr: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginBottom: 12,
  },
  heading4: {
    fontFamily: 'Lexend-Medium',
    fontSize: 18,
    marginBottom: 12,
  },
  heading5: {
    fontFamily: 'Lexend-Medium',
    fontSize: 16,
    marginBottom: 12,
  },
  heading6: {
    fontFamily: 'Lexend-Medium',
    fontSize: 14,
    marginBottom: 12,
  },
  code_block: {
    fontFamily: 'monospace',
    backgroundColor: '#eee',
    padding: 8,
    borderRadius: 4,
  },
  fence: {
    fontFamily: 'Lexend-Medium',
    backgroundColor: '#eee',
    padding: 8,
    borderRadius: 4,
  },
  bullet_list: {
    fontFamily: 'Lexend-Regular',
  },
  ordered_list: {
    fontFamily: 'Lexend-Regular',
  },
  th: {
    fontFamily: 'Lexend-Bold',
    padding: 8,
  },
  td: {
    fontFamily: 'Lexend-Regular',
    padding: 8,
  },
};
