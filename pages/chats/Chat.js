/* eslint-disable react-native/no-inline-styles */
import { Image, FlatList, Text, TouchableOpacity, View, BackHandler, Dimensions } from 'react-native';
import { Fragment, useEffect, useState, useRef, useCallback } from 'react';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { useDispatch, useSelector } from 'react-redux';
import { aiAskSelector } from '../../redux/selector/aiAskSelector';
import { aiAskActions } from '../../redux/slice/ai/ask/aiAskSlice';
import LottieView from 'lottie-react-native';
import { BackButton } from '../../components/button/BackButton';
import ImageView from 'react-native-image-viewing';
import { useFocusEffect } from '@react-navigation/native';
import Markdown from 'react-native-markdown-display';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { chatActions } from '../../redux/slice/chat/chatSlice';
import { Trial } from '../subscription/trial/Trial';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';
import { useChat } from '../../components/ChatContext';
import { Coin } from '../../components/coin/Coin';
import Toast from 'react-native-toast-message';

export const Chat = ({ navigation, route }) => {
    const { initialMessage, initialImage, type, contentType, userType, subject } = route?.params;
    const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
    const [selectedImageUri, setSelectedImageUri] = useState(null);
    const [initialDisabled, setInitialDisabled] = useState(true);
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const [isFocus, setIsFocus] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputMsg, setInputMsg] = useState('');
    const dispatch = useDispatch();
    const aiAskData = useSelector(aiAskSelector);
    const [isLoading, setIsLoading] = useState(false);
    const [currentChatId, setCurrentChatId] = useState();
    const [chatLimitModal, setChatLimitModal] = useState({ 'status': false, 'message': '' });
    const [coinRefresh, setCoinRefresh] = useState(false);
    const flatListRef = useRef(null);
    const { message, setIsAnswerLoading } = useChat();
    useEffect(() => {
        if (message?.img) {
            onAsk(message?.msg, message?.img, message?.type);
        } else if (message?.msg) {
            onAsk(message?.msg, null, null);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [message]);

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
        dispatch(chatActions.reset());
    }, [dispatch]);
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
            let filteredArr = messages?.filter(e => e?.type === 'ai');
            if (filteredArr?.length === 1) {
                if (filteredArr?.find(e => e?.message === 'Okay Sure! give me a moment to scan it') || filteredArr?.find(e => e?.message === initialMessage)) {
                    setInitialDisabled(true);
                } else {
                    setInitialDisabled(false);
                }
            } else if (filteredArr?.length > 1) {
                setInitialDisabled(false);
            }
        }
    }, [initialMessage, messages]);
    const onAsk = async (msg, img, imageType, actionType, actionImage) => {
        console.log(msg, img, imageType, actionType);
        if (!isLoading) {
            if (inputMsg?.length > 0 || msg?.length > 0 || img) {
                dispatch(aiAskActions?.reset());
                setIsLoading(true);
                setIsAnswerLoading(true);
                setMessages(prev => [...prev, { 'message': inputMsg ? inputMsg?.trim() : msg?.trim(), 'type': 'user', 'img': img ? img : '', 'contentType': imageType ? imageType : contentType }]);
                let attachedFileObj = null;

                if (img instanceof File) {
                    attachedFileObj = {
                        name: img.name,
                        type: img.type,
                        uri: URL.createObjectURL(img), // generates a temporary URI for local use
                    };
                    let answerObj = {
                        'type': 'ai',
                        'icon': true,
                        'message': 'Okay Sure! give me a moment to scan it',
                        'id': aiAskData?.data?.message?.id,
                    };
                    setMessages(prev => [...prev, { ...answerObj }]);
                } else if (typeof img === 'string' && img !== '') {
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
                    let answerObj = {
                        'type': 'ai',
                        'icon': true,
                        'message': 'Okay Sure! give me a moment to scan it',
                        'id': aiAskData?.data?.message?.id,
                    };
                    setMessages(prev => [...prev, { ...answerObj }]);
                }

                const formData = new FormData();
                if (msg === 'Explain it') {
                    formData.append('question', actionType);
                    if (actionImage) {
                        attachedFileObj = await urlToFile(actionImage);
                    }
                } else if (msg === 'Solve it') {
                    formData.append('question', actionType);
                    if (actionImage) {
                        attachedFileObj = await urlToFile(actionImage);
                    }
                } else {
                    formData.append('question', inputMsg ? inputMsg?.trim() : msg?.trim());
                }
                if (attachedFileObj) {
                    formData.append('attachedFile', attachedFileObj);
                }
                if (type && !actionType) {
                    formData.append('type', type);
                }
                if (currentChatId) {
                    dispatch(aiAskActions.ask({ formData, chatId: currentChatId }));
                } else {
                    dispatch(aiAskActions.ask({ formData }));
                }
                console.log({ formData, chatId: currentChatId });
                setInputMsg('');
            }
        }
        // setIsFocus(false);
    };
    useEffect(() => {
        console.log(aiAskData);
        if (
            isLoading &&
            aiAskData &&
            aiAskData?.data?.message
        ) {
            if (aiAskData?.data?.status) {
                let tempArr = [...messages]; // ✅ shallow copy
                let lastUserMessage = { ...tempArr[tempArr.length - 2] }; // ✅ shallow copy of last message

                if (lastUserMessage?.img) {
                    lastUserMessage.img = aiAskData?.data?.message?.fileUsed?.replace('admin', 'api');
                    tempArr[tempArr.length - 2] = lastUserMessage;
                }

                setMessages(tempArr); // ✅ triggers re-render

                setMessages(prev => {
                    const lastMessage = prev[prev.length - 1];

                    let answerObj = {
                        type: 'ai',
                        icon: lastMessage?.type === 'user',
                        message: checkInputType(aiAskData?.data?.message?.answer?.trim()) !== 'image' ? aiAskData?.data?.message?.answer?.trim() : '',
                        id: aiAskData?.data?.message?.id,
                        answerImage: checkInputType(aiAskData?.data?.message?.answer) === 'image' ? aiAskData?.data?.message?.answer : '',
                    };

                    setCurrentChatId(aiAskData?.data?.message?.id);

                    return [...prev, answerObj];
                });

                setIsLoading(false);
                setIsAnswerLoading(false);
                setChatLimitModal({ 'status': false });
                setCoinRefresh(true);
            } else {
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: aiAskData?.data?.message,
                    visibilityTime: 2000,
                });
                setIsLoading(false);
                setChatLimitModal({ 'status': true, 'message': aiAskData?.data?.message });
                setIsAnswerLoading(false);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [aiAskData, isLoading]);
    function checkInputType(input) {
        // Regex to check if input is an image URL
        const imageRegex = /(https?:\/\/[^\s]+?\.(png|jpg|jpeg|gif|webp)(\?[^\s]*)?)$/i;

        if (imageRegex.test(input.trim())) {
            return 'image';
        } else {
            return 'text';
        }
    }
    // Alternative simpler approach using string manipulation
    function extractFileInfoSimple(url) {
        // Extract the filename with extension using regex
        const filenameMatch = url.match(/\/([^\/?]+)\.(png|jpg|jpeg|gif|webp)(?=\?|$)/i);

        if (!filenameMatch) {
            return {
                name: null,
                type: null,
                uri: url,
            };
        }

        const filenameWithExtension = filenameMatch[1];
        const extension = filenameMatch[2];
        const filename = filenameWithExtension; // Already without extension in the match group

        return {
            name: filename,
            type: `image/${extension.toLowerCase()}`,
            uri: url,
        };
    }

    const renderMessage = ({ item, index }) => {
        return (
            <Fragment key={index}>
                {
                    item?.type === 'user' ?
                        <View style={[styles.userContainer]}>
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
                        </View>
                        :
                        <Fragment>
                            {
                                item?.icon &&
                                <View style={styles?.aiIcoContainer}>
                                    <Image source={require('../../assets/icons/assistant.png')} />
                                    <Text style={[styles?.aiIcoText, isDark && styles.aiIcoTextDark]}>Assistant</Text>
                                </View>
                            }
                            <View style={[styles.aiContainer, {
                                marginBottom: (index === messages?.length - 1 || item?.message !== 'Okay Sure! give me a moment to scan it') ? 28 : 0,
                            }]}>
                                {
                                    item?.message &&
                                    <View style={[styles.aiMessage, isDark && styles.aiMessageDark]}>
                                        {item?.message && <Markdown
                                            style={{
                                                body: [
                                                    styles.messageText,
                                                    isDark && styles.aiMessageTextDark,
                                                ],
                                                ...(isDark ? markdownStylesDark : markdownStyles),
                                            }}>{item?.message}</Markdown>}
                                        {
                                            (index === messages?.length - 1 || item?.message !== 'Okay Sure! give me a moment to scan it')
                                            // <View style={styles?.feedbackContainer}>
                                            //     <TouchableOpacity>
                                            //         <Image source={require('../../assets/icons/like.png')} style={styles?.feebbackIcon} />
                                            //     </TouchableOpacity>
                                            //     <View style={styles?.feedbackSeparator} />
                                            //     <TouchableOpacity>
                                            //         <Image source={require('../../assets/icons/dislike.png')} style={styles?.feebbackIcon} />
                                            //     </TouchableOpacity>
                                            //     <View style={styles?.feedbackSeparator} />
                                            //     <TouchableOpacity>
                                            //         <Image source={require('../../assets/icons/new-file.png')} style={styles?.feebbackIcon} />
                                            //     </TouchableOpacity>
                                            // </View>
                                        }
                                    </View>
                                }
                                {
                                    item?.img &&
                                    <View style={styles.userMessageImage}>
                                        {item?.img && <Image source={{ uri: item?.img }} style={styles.userMessageImageBox} />}
                                    </View>
                                }
                                {
                                    item?.answerImage &&
                                    <View>
                                        <TouchableOpacity
                                            onPress={() => {
                                                setSelectedImageUri(item?.answerImage);
                                                setIsImageViewerVisible(true);
                                            }}
                                        >
                                            {item?.answerImage && (
                                                <Image
                                                    source={{ uri: item?.answerImage }}
                                                    style={{
                                                        width: Dimensions.get('window').width * 0.7,    // 70% of screen width
                                                        height: Dimensions.get('window').width * 0.7,   // keep it square (adjust as needed)
                                                        borderRadius: 12,
                                                    }}
                                                    resizeMode="contain"  // or "cover" depending on your need
                                                />
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                }
                            </View>
                        </Fragment>
                }
                {
                    (isLoading && index === messages?.length - 1) && (
                        <Fragment>
                            {/* Show Assistant icon only if last message is from user */}
                            {messages?.[messages.length - 1]?.type === 'user' && (
                                <View style={styles?.aiIcoContainer}>
                                    <Image source={require('../../assets/icons/assistant.png')} />
                                    <Text style={[styles?.aiIcoText, isDark && styles.aiIcoTextDark]}>Assistant</Text>
                                </View>
                            )}

                            {/* Loader always shows while loading */}
                            <View style={[styles.aiContainer, {
                                paddingTop: 8,
                            }]}>
                                <View style={[
                                    styles.aiMessage,
                                    isDark && styles.aiMessageDark,
                                    { backgroundColor: 'transparent' },
                                ]}>
                                    <LottieView
                                        source={
                                            isDark
                                                ? require('../../assets/lottie/chat_loading.json')
                                                : require('../../assets/lottie/chat_loading_light.json')
                                        }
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
                    )
                }


            </Fragment >
        );
    };
    const getLastAIMessage = () => {
        console.log(messages);
        for (let i = messages.length - 1; i >= 0; i--) {
            if (messages[i]?.type === 'ai') {
                return messages[i]?.message ?
                    {
                        'message': messages[i]?.message,
                        'type': 'text',
                    } :
                    {
                        'answerImage': messages[i]?.answerImage,
                        'type': 'image',
                    };
            }
        }
        return '';
    };
    const urlToFile = async (url) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();

            // extract extension from URL
            const ext = url.split('.').pop().split('?')[0];
            const fileName = `downloaded.${ext}`;

            return {
                uri: url, // React Native FormData accepts this remote URL
                type: blob.type || `image/${ext}`,
                name: fileName,
            };
        } catch (error) {
            console.error('Error converting URL to file:', error);
            return null;
        }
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
                    <TouchableOpacity disabled={(isLoading || initialDisabled)} onPress={() => {
                        navigation?.navigate('saveChat', { 'messages': messages, 'chatId': currentChatId, 'subject': subject ?? '' });
                    }} style={[styles?.saveButton]}>
                        <Text style={[(isLoading || initialDisabled) ? styles.saveTextDisabled : styles.saveText, (isLoading || initialDisabled) ? isDark ? styles?.saveTextDarkDisabled : styles.saveTextDark : styles.saveTextDark]}>Save</Text>
                    </TouchableOpacity>
                    <Coin isRefresh={coinRefresh} onRequestFinished={() => setCoinRefresh(false)} />
                </View>
            </View>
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
                        <TouchableOpacity disabled={(isLoading || initialDisabled)} onPress={() => {
                            const data = getLastAIMessage();
                            if (data?.type === 'text') {
                                onAsk('Explain it', null, null, `${data?.message}\n\nExplain your answer clearly and in detail`);
                            } else if (data?.type === 'image') {
                                onAsk('Explain it', null, null, 'Explain it', data?.answerImage);
                            }
                        }} style={[styles?.aiToolsBox, isDark && styles.aiToolsBoxDark, (isLoading || initialDisabled) ? isDark ? styles?.aiToolsBoxDisabledDark : styles?.aiToolsBoxDisabled : isDark ? styles.aiToolsBoxDark : styles?.aiToolsBox]}>
                            <Text style={[styles.aiToolsText, isDark && styles.aiToolsTextDark]}>Explain it</Text>
                        </TouchableOpacity>
                        <TouchableOpacity disabled={(isLoading || initialDisabled)} onPress={() => {
                            const data = getLastAIMessage();
                            if (data?.type === 'text') {
                                onAsk('Solve it', null, null, `${data?.message}\n\nSolve it`);
                            } else if (data?.type === 'image') {
                                onAsk('Solve it', null, null, 'Solve it', data?.answerImage);
                            }
                        }} style={[styles?.aiToolsBox, isDark && styles.aiToolsBoxDark, (isLoading || initialDisabled) ? isDark ? styles?.aiToolsBoxDisabledDark : styles?.aiToolsBoxDisabled : isDark ? styles.aiToolsBoxDark : styles?.aiToolsBox]}>
                            <Text style={[styles.aiToolsText, isDark && styles.aiToolsTextDark]}>Solve it</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            disabled={(isLoading || initialDisabled)}
                            onPress={() => {
                                navigation.navigate('scanTask');
                            }} style={[styles?.aiToolsBox, isDark && styles.aiToolsBoxDark, (isLoading || initialDisabled) ? isDark ? styles?.aiToolsBoxDisabledDark : styles?.aiToolsBoxDisabled : isDark ? styles.aiToolsBoxDark : styles?.aiToolsBox]}>
                            <Text style={[styles.aiToolsText, isDark && styles.aiToolsTextDark]}>Re-Scan it</Text>
                        </TouchableOpacity>
                    </View>
                    {/* <View style={[styles.inputMain, isDark && styles.inputMainDark]}>
                            <View style={[styles.inputContainer]}>
                                <TextInput
                                    style={[styles?.inputBox, isDark && styles?.inputBoxDark]}
                                    placeholder="Ask me anything....."
                                    placeholderTextColor={isDark ? '#919198' : 'rgba(37, 37, 56, 0.5)'}
                                    onFocus={() => setIsFocus(true)}
                                    onBlur={() => setIsFocus(false)}
                                    returnKeyType="send"
                                    multiline
                                    value={inputMsg}
                                    onChangeText={(v) => setInputMsg(v)}
                                    onSubmitEditing={onAsk}
                                />
                                <View style={styles?.inputButtonContainer}>
                                    <TouchableOpacity onPress={openGallery}>
                                        {
                                            isDark ?
                                                <Image
                                                    source={require('../../assets/icons/galary_dark.png')}
                                                    style={styles.inputButtonIcon}
                                                    resizeMode="contain"
                                                /> :
                                                <Image
                                                    source={require('../../assets/icons/galary.png')}
                                                    style={styles.inputButtonIcon}
                                                    resizeMode="contain"
                                                />
                                        }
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
                                            {
                                                isDark ?
                                                    <Image
                                                        source={require('../../assets/icons/calculator_dark.png')}
                                                        style={styles.inputButtonIcon}
                                                        resizeMode="contain"
                                                    /> :
                                                    <Image
                                                        source={require('../../assets/icons/calculator.png')}
                                                        style={styles.inputButtonIcon}
                                                        resizeMode="contain"
                                                    />
                                            }
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </View>
                        </View> */}
                </View>
            </View>
            <ImageView
                images={[{ uri: selectedImageUri }]}
                imageIndex={0}
                visible={isImageViewerVisible}
                onRequestClose={() => setIsImageViewerVisible(false)}
            />
            <Trial open={chatLimitModal?.status} line1={chatLimitModal?.message} onClose={() => setChatLimitModal({ 'status': false, 'message': '' })} />
        </MainWrapper>
    );
};

const styles = responsiveStyleWrapper({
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
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 16,
        alignItems: 'center',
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
    saveButton: {
        height: '100%',
        borderRadius: 17.48,
    },
    saveText: {
        fontFamily: 'Lexend-Medium',
        fontWeight: '500',
        fontSize: 15,
        lineHeight: 29.43,
        textAlign: 'center',
        color: '#FF7F23',
    },
    saveTextDisabled: {
        fontFamily: 'Lexend-Medium',
        fontWeight: '500',
        fontSize: 15,
        lineHeight: 29.43,
        textAlign: 'center',
        color: '#292929',
    },
    saveTextDark: {
        color: '#FF9446',
    },
    saveTextDarkDisabled: {
        color: 'rgba(255, 148, 70,0.75)',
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
        marginBottom: 78,
        padding: 20,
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
        color: '#fff',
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
        fontWeight: '300',
        color: '#292929',
        // backgroundColor:'red',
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
        width: '90%',
        paddingHorizontal: 12,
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

export const chatStyles = styles;

export const markdownStyles = responsiveStyleWrapper({
    heading1: {
        fontSize: 24,
        fontFamily: 'Lexend-SemiBold',
        marginBottom: 12,
        color: '#312F34',
    },
    heading2: {
        fontSize: 20,
        fontFamily: 'Lexend-Medium',
        marginBottom: 12,
        color: '#312F34',
    },
    heading3: {
        fontSize: 16,
        fontFamily: 'Lexend-SemiBold',
        marginBottom: 12,
        color: '#312F34',
    },
    text: {
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
        lineHeight: 20,
    },
    strong: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#312F34',
    },
    em: {
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
    },
    blockquote: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#f0f0f0',
        borderLeftWidth: 4,
        borderLeftColor: '#ccc',
        marginVertical: 8,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
        fontSize: 14,
    },
    code_inline: {
        backgroundColor: '#eee',
        padding: 4,
        borderRadius: 4,
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
    },
    link: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    list_item: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    hr: {
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        marginBottom: 12,
        fontFamily: 'Lexend-Light',
    },
    heading4: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    heading5: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    heading6: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    code_block: {
        fontFamily: 'Lexend-Light',
        backgroundColor: '#FEDFC2',
        padding: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#C4C4C4',
        color: '#312F34',
        fontSize: 14,
    },
    fence: {
        fontFamily: 'Lexend-Light',
        backgroundColor: '#FEDFC2',
        padding: 8,
        borderRadius: 4,
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    bullet_list: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    ordered_list: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    th: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        padding: 8,
    },
    td: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        padding: 8,
    },
});
export const markdownStylesDark = responsiveStyleWrapper({
    heading1: {
        fontSize: 24,
        fontFamily: 'Lexend-SemiBold',
        marginBottom: 12,
        color: '#312F34',
    },
    heading2: {
        fontSize: 20,
        fontFamily: 'Lexend-Medium',
        marginBottom: 12,
        color: '#312F34',
    },
    heading3: {
        fontSize: 16,
        fontFamily: 'Lexend-SemiBold',
        marginBottom: 12,
        color: '#312F34',
    },
    text: {
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
        lineHeight: 20,
    },
    strong: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#312F34',
    },
    em: {
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
    },
    blockquote: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#f0f0f0',
        borderLeftWidth: 4,
        borderLeftColor: '#ccc',
        marginVertical: 8,
        fontFamily: 'Lexend-Light',
        color: '#F2F2F2',
        fontSize: 14,
    },
    code_inline: {
        backgroundColor: '#eee',
        padding: 4,
        borderRadius: 4,
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
    },
    link: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    list_item: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    hr: {
        borderBottomWidth: 1,
        borderBottomColor: '#F2F2F2',
        marginBottom: 12,
        fontFamily: 'Lexend-Light',
    },
    heading4: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    heading5: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    heading6: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    code_block: {
        fontFamily: 'Lexend-Light',
        backgroundColor: '#2F2F3F',
        padding: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        color: '#312F34',
        fontSize: 14,
    },
    fence: {
        fontFamily: 'Lexend-Light',
        backgroundColor: '#2F2F3F',
        padding: 8,
        borderRadius: 4,
        fontSize: 14,
        marginBottom: 12,
        color: '#F2F2F2',
    },
    bullet_list: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    ordered_list: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    th: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        padding: 8,
    },
    td: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        padding: 8,
    },
});
