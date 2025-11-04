/* eslint-disable react-native/no-inline-styles */
import { useSelector } from 'react-redux';
import { useRef, useState, Fragment } from 'react';
import {
    Dimensions,
    FlatList,
    Image,
    Pressable,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Markdown from 'react-native-markdown-display';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { chatStyles, markdownStyles } from '../Chat';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SubjectInfo } from './subjectInfo/SubjectInfo';
import { responsiveStyleWrapper } from '../../../components/responsive/responsiveStyleWrapper';

export const SaveChat = ({ navigation, route }) => {
    const { messages, chatId, subject } = route?.params;
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const [isSubjectSheet, setSubjectSheet] = useState(false);

    const [selectionMessages, setSelectionMessages] = useState([]);
    const flatListRef = useRef();

    const toggleSelectAll = () => {
        if (selectionMessages.length === messages?.length) {
            setSelectionMessages([]);
        } else {
            const allIndexes = messages?.map((_, index) => index) || [];
            setSelectionMessages(allIndexes);
        }
    };

    const onSelectMessage = (index) => {
        setSelectionMessages((prev) =>
            prev.includes(index)
                ? prev.filter((i) => i !== index)
                : [...prev, index]
        );
    };

    const getMessageWrapperStyle = (index) => [
        styles.messageWrapper,
        selectionMessages.includes(index) && styles.messageSelected,
        (selectionMessages.includes(index) && isDark) && styles?.messageSelectedDark,
    ];

    const renderUserMessage = (item, index) => (
        <Pressable
            style={getMessageWrapperStyle(index)}
            onLongPress={() => onSelectMessage(index)}
        >
            <View style={chatStyles.userContainer}>
                {item?.message && (
                    <View style={[chatStyles.userMessage, isDark && chatStyles.userMessageDark]}>
                        <Text style={[chatStyles.messageText, isDark && chatStyles.messageTextDark]}>
                            {item.message}
                        </Text>
                    </View>
                )}
                {item?.img && (
                    item?.contentType === 'image' ? (
                        <View style={chatStyles.userMessageImage}>
                            <TouchableOpacity>
                                <Image source={{ uri: item.img }} style={chatStyles.userMessageImageBox} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={[chatStyles.userMessage, isDark && chatStyles.userMessageDark]}>
                            <Text style={[chatStyles.messageText, isDark && chatStyles.messageTextDark]}>
                                File: {item?.img?.split('/').pop()}
                            </Text>
                        </View>
                    )
                )}
            </View>
        </Pressable>
    );

    const renderAiMessage = (item, index) => (
        <Fragment>
            {item?.icon && (
                <View style={chatStyles.aiIcoContainer}>
                    <Image source={require('../../../assets/icons/assistant.png')} />
                    <Text style={[chatStyles.aiIcoText, isDark && chatStyles.aiIcoTextDark]}>
                        Assistant
                    </Text>
                </View>
            )}
            <Pressable
                style={getMessageWrapperStyle(index)}
                onLongPress={() => onSelectMessage(index)}
            >
                <View style={[chatStyles.aiContainer, index === messages?.length - 1 && styles.lastMessage]}>
                    {item?.message && (
                        <View style={[chatStyles.aiMessage, isDark && chatStyles.aiMessageDark]}>
                            <Markdown style={{ body: [chatStyles.messageText, isDark && chatStyles.aiMessageTextDark], ...markdownStyles }}>
                                {item.message}
                            </Markdown>
                        </View>
                    )}
                    {item?.img && (
                        <View style={chatStyles.userMessageImage}>
                            <Image source={{ uri: item.img }} style={chatStyles.userMessageImageBox} />
                        </View>
                    )}
                    {
                        item?.answerImage &&
                        <View>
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
                        </View>
                    }
                </View>
            </Pressable>
        </Fragment>
    );

    const renderMessage = ({ item, index }) => (
        <Fragment key={index}>
            {item?.type === 'user' ? renderUserMessage(item, index) : renderAiMessage(item, index)}
            {(index === messages?.length - 1 && item?.type === 'user') && (
                <View style={chatStyles.aiIcoContainer}>
                    <Image source={require('../../../assets/icons/assistant.png')} />
                    <Text style={[chatStyles.aiIcoText, isDark && chatStyles.aiIcoTextDark]}>Assistant</Text>
                </View>
            )}
        </Fragment>
    );

    const allSelected = selectionMessages.length === messages?.length;

    return (
        <GestureHandlerRootView style={styles.conatiner}>
            <MainWrapper isDark={isDark} style={styles.main}>
                <View>
                    <View style={styles.headerContainer}>
                        <Text style={[styles.saveChatText, isDark && styles.saveChatTextDark]}>Save Chat</Text>
                        <TouchableOpacity onPress={() => {
                            setSelectionMessages([]);
                            navigation?.goBack();
                        }}>
                            <Image
                                style={styles.closeImage}
                                source={isDark
                                    ? require('../../../assets/icons/close_dark.png')
                                    : require('../../../assets/icons/close.png')}
                            />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={toggleSelectAll} style={styles.selectionContainer}>
                        <View style={[
                            allSelected ? styles.selectionBox : styles.unSelectionBox,
                            isDark && (allSelected ? styles.selectionBoxDark : styles.unSelectionBoxDark),
                        ]}>
                            {allSelected && (
                                <Image
                                    style={styles.selectionIcon}
                                    source={require('../../../assets/icons/check.png')}
                                />
                            )}
                        </View>
                        <Text style={[styles.selectionText, isDark && styles.selectionTextDark]}>
                            Select All
                        </Text>
                    </TouchableOpacity>
                </View>
                <View style={chatStyles.flexFullAndBetween}>
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderMessage}
                        keyExtractor={(_, index) => index.toString()}
                        contentContainerStyle={chatStyles.messageContainer}
                    // onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    // onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    />
                </View>
                {selectionMessages?.length > 0 ?
                    <View style={styles.saveButtonContainer}>
                        <TouchableOpacity style={styles.saveButton} onPress={() => { setSubjectSheet(true); }}>
                            <Text style={styles.saveButtonText}>Save</Text>
                        </TouchableOpacity>
                    </View> : null}
            </MainWrapper>
            <SubjectInfo
                selectionMessages={selectionMessages?.map(index => messages[index])}
                open={isSubjectSheet}
                onClose={() => { setSubjectSheet(false); }}
                chatId={chatId}
                subject={subject}
            />
        </GestureHandlerRootView>
    );
};

const styles = responsiveStyleWrapper({
    conatiner: {
        flex: 1,
    },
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
    saveChatText: {
        fontFamily: 'Lexend-Medium',
        fontWeight: '500',
        fontSize: 20,
        lineHeight: 29.43,
        color: '#252538',
    },
    saveChatTextDark: {
        color: '#FFFFFF',
    },
    closeImage: {
        height: 41,
        width: 41,
        resizeMode: 'contain',
    },
    selectionContainer: {
        paddingHorizontal: 16,
        flexDirection: 'row',
        gap: 16,
        alignItems: 'center',
    },
    selectionBox: {
        height: 20,
        width: 20,
        borderRadius: 3,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FF7F23',
    },
    selectionBoxDark: {
        backgroundColor: '#FF9446',
    },
    unSelectionBox: {
        height: 20,
        width: 20,
        borderRadius: 3,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.75,
        borderColor: '#FF7F23',
    },
    unSelectionBoxDark: {
        borderColor: '#FF9446',
    },
    selectionIcon: {
        resizeMode: 'contain',
    },
    selectionText: {
        fontFamily: 'Lexend-Regular',
        fontWeight: '400',
        fontSize: 14,
        lineHeight: 14,
        color: '#000000',
    },
    selectionTextDark: {
        color: '#FFFFFF',
    },
    messageWrapper: {
        backgroundColor: 'transparent',
    },
    messageSelected: {
        backgroundColor: 'rgba(255, 165, 82, .05)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        marginHorizontal: -16,
        marginBottom: 8,
    },
    messageSelectedDark: {
        backgroundColor: 'rgba(255, 165, 82, .2)',
    },
    lastMessage: {
        marginBottom: 28,
    },
    saveButtonContainer: {
        height: 93,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    saveButton: {
        height: 50,
        width: '60%',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 28,
        backgroundColor: '#FF7F23',
        marginBottom:60
    },
    saveButtonText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        color: '#fff',
    },
});

