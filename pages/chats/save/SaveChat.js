import { useSelector } from 'react-redux';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Fragment, useRef } from 'react';
import { chatStyles, markdownStyles } from '../Chat';
import Markdown from 'react-native-markdown-display';
import LottieView from 'lottie-react-native';
export const SaveChat = ({ navigation, route }) => {
    const { messages } = route?.params;
    console.log(messages);
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const flatListRef = useRef();
    const renderMessage = ({ item, index }) => {
        return (
            <Fragment key={index}>
                {
                    item?.type === 'user' ? (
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
                    ) : (
                        <Fragment>
                            {item?.icon && (
                                <View style={chatStyles.aiIcoContainer}>
                                    <Image source={require('../../../assets/icons/assistant.png')} />
                                    <Text style={[chatStyles.aiIcoText, isDark && chatStyles.aiIcoTextDark]}>
                                        Assistant
                                    </Text>
                                </View>
                            )}
                            <View
                                style={[
                                    chatStyles.aiContainer,
                                    {
                                        marginBottom: (index === messages?.length - 1 || item?.message !== 'Okay Sure! give me a moment to scan it') ? 28 : 0,
                                    },
                                ]}>
                                {item?.message && (
                                    <View style={[chatStyles.aiMessage, isDark && chatStyles.aiMessageDark]}>
                                        <Markdown
                                            style={{
                                                body: [chatStyles.messageText, isDark && chatStyles.aiMessageTextDark],
                                                ...markdownStyles,
                                            }}>
                                            {item.message}
                                        </Markdown>
                                    </View>
                                )}
                                {item?.img && (
                                    <View style={chatStyles.userMessageImage}>
                                        <Image source={{ uri: item.img }} style={chatStyles.userMessageImageBox} />
                                    </View>
                                )}
                            </View>
                        </Fragment>
                    )
                }

                {(index === messages?.length - 1) && (
                    <Fragment>
                        {messages?.[messages.length - 1]?.type === 'user' && (
                            <View style={chatStyles.aiIcoContainer}>
                                <Image source={require('../../../assets/icons/assistant.png')} />
                                <Text style={[chatStyles.aiIcoText, isDark && chatStyles.aiIcoTextDark]}>
                                    Assistant
                                </Text>
                            </View>
                        )}
                    </Fragment>
                )}
            </Fragment>
        );
    };

    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.headerContainer}>
                <Text style={[styles?.saveChatText, isDark && styles?.saveChatTextDark]}>Save Chat</Text>
                <TouchableOpacity onPress={() => {
                    navigation?.goBack();
                }}>
                    <Image
                        style={styles.closeImage}
                        source={
                            isDark
                                ? require('../../../assets/icons/close_dark.png')
                                : require('../../../assets/icons/close.png')
                        }
                    />
                </TouchableOpacity>
            </View>
            <View style={styles?.selectionContainer}>
                <TouchableOpacity style={[styles?.selectionBox, isDark && styles?.selectionBoxDark]}>
                    <Image
                        style={styles?.selectionIcon}
                        source={
                            require('../../../assets/icons/check.png')
                        }
                    />
                </TouchableOpacity>
                <Text style={[styles?.selectionText, isDark && styles?.selectionTextDark]}>Select All</Text>
            </View>
            <View style={chatStyles.flexFullAndBetween}>
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item, index) => index.toString()}
                    contentContainerStyle={chatStyles.messageContainer}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
                    ListFooterComponent={<View style={{ height: 24 }} />}
                />
            </View>
        </MainWrapper>
    );
};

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
    },
    selectionContainer: {
        paddingHorizontal: 16,
        paddingBottom: 16,
        flexDirection: 'row',
        gap: 16,
        alignItems: 'center',
    },
    selectionBox: {
        height: 20,
        width: 20,
        borderRadius: 3,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FF7F23',
    },
    selectionBoxDark: {
        backgroundColor: '#FF9446',
    },
    selectionIcon: {
        // height: 10.2,
        // width: 7.29,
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
});
