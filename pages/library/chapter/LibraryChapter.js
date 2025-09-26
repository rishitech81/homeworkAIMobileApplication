import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useMemo } from 'react';
import {
    Dimensions,
    FlatList,
    Image,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { BackButton } from '../../../components/button/BackButton';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { chatSelector } from '../../../redux/selector/chat/chatSelector';
import { chatActions } from '../../../redux/slice/chat/chatSlice';
import { responsiveStyleWrapper } from '../../../components/responsive/responsiveStyleWrapper';

const { width } = Dimensions.get('window');

export const LibraryChapter = ({ navigation, route }) => {
    const data = route?.params;
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const dispatch = useDispatch();
    const chatData = useSelector(chatSelector);

    useEffect(() => {
        const subject = data?.data?.subject;
        dispatch(chatActions.recentChatsBySubject({ subject }));
        return () => dispatch(chatActions.reset());
    }, [dispatch, data]);

    const recentChatData = useMemo(() => {
        console.log(chatData);
        if (!chatData?.data?.rows) { return []; }
        let tempArr = [];
        chatData.data.rows.filter((e) => {
            if (e?.subjectData?.subject) {
                const message = (e?.chatData || [])
                    .map((item) => item.message)
                    .join(' ')
                    .slice(0, 100);

                const date = new Date(e?.createdAt).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                });

                tempArr.push({
                    subject: e?.subjectData?.subject,
                    chapterName: e?.subjectData?.chapterName,
                    message,
                    date,
                });
            }
        });
        return tempArr;
    }, [chatData]);

    const cardThemes = useMemo(
        () => [
            { backgroundColor: 'rgba(71, 147, 255, 0.15)', tagColor: '#4793FF' },
            { backgroundColor: 'rgba(255, 127, 35, 0.15)', tagColor: '#FF7F23' },
            { backgroundColor: 'rgba(255, 203, 77, 0.15)', tagColor: '#FFCB4D' },
        ],
        []
    );

    const getTheme = (index) => {
        const row = Math.floor(index / 2);
        const col = index % 2;
        return cardThemes[(row + col) % 3];
    };

    const renderSavedItem = ({ item, index }) => {
        const theme = getTheme(index);
        return (
            <TouchableOpacity
                onPress={() => {
                    console.log(item);
                    navigation?.navigate('libraryNotes', { 'data': item });
                }}
                style={[styles.savedItem, index % 2 === 0 && styles.savedItemMargin, { backgroundColor: theme.backgroundColor }]}>
                <View style={styles.savedContent}>
                    <Text style={[styles.dateText, isDark && styles.dateTextDark]} numberOfLines={1}>
                        {item.date}
                    </Text>
                    <Text style={[styles.chapterTitle, isDark && styles.chapterTitleDark]} numberOfLines={1}>
                        {item.chapterName}
                    </Text>
                    <Text style={[styles.detailText, isDark && styles.detailTextDark]} numberOfLines={5}>
                        {item.message}
                    </Text>
                </View>
                <View style={styles.moreDetailsButton}>
                    <Text style={[styles.moreDetails, isDark && styles.moreDetailsDark]}>more details</Text>
                    <Image
                        source={require('../../../assets/icons/chevron_right_circle.png')}
                        style={[styles.chevronSmallIcon, { tintColor: theme.tagColor }]}
                    />
                </View>
            </TouchableOpacity>
        );
    };

    const renderQuizItem = ({ item, index }) => (
        <TouchableOpacity style={[styles.savedItem, styles.quizItem]}>
            <View style={styles.savedContent}>
                <Text style={[styles.dateText, isDark && styles.dateTextDark]} numberOfLines={1}>
                    {item.date}
                </Text>
                <Text style={[styles.chapterTitle, isDark && styles.chapterTitleDark]} numberOfLines={1}>
                    {item.chapterName}
                </Text>
                <Text style={[styles.quizTitle, isDark && styles.quizTitleDark]} numberOfLines={1}>
                    Quiz title
                </Text>
            </View>
            <View style={styles.moreDetailsButton}>
                <Text style={[styles.moreDetails, isDark && styles.moreDetailsDark]}>20 Questions</Text>
                <Image
                    source={require('../../../assets/icons/chevron_right_circle.png')}
                    // eslint-disable-next-line react-native/no-inline-styles
                    style={[styles.chevronSmallIcon, { tintColor: '#FF7F23' }]}
                />
            </View>
        </TouchableOpacity>
    );

    const renderQuizList = () => (
        <View style={styles.savedWrapper}>
            <Text style={[styles.savedHeader, isDark && styles.savedHeaderDark]}>Recently Quizzes</Text>
            <FlatList
                horizontal
                data={recentChatData}
                renderItem={renderQuizItem}
                keyExtractor={(_, index) => index.toString()}
                contentContainerStyle={styles.savedList}
                showsHorizontalScrollIndicator={false}
            />
        </View>
    );

    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.headerContainer}>
                <View style={styles?.rightContainer}>
                    <BackButton />
                    <Text style={[styles?.subjectName, isDark && styles?.subjectNameDark]}>{data?.data?.subject}</Text>
                </View>
                <View style={styles.rightContainer}>
                    <TouchableOpacity onPress={()=>{navigation?.navigate('root');}}>
                        <Image style={styles.scanImage} source={require('../../../assets/icons/scan_circle.png')} />
                    </TouchableOpacity>
                    <TouchableOpacity>
                        <Image
                            style={styles.menuImage}
                            source={isDark ? require('../../../assets/icons/three_dots_dark.png') : require('../../../assets/icons/three_dots.png')}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.chapterSection}>
                <Image
                    source={{ uri: data?.data?.subjectImage?.replace('admin', 'api') }}
                    style={styles.chapterImage}
                />
                <View style={styles.buttonsView}>
                    {[
                        {
                            count: data?.data?.chapterCount ?? '0',
                            icon: require('../../../assets/icons/chapter_circle.png'),
                            label: 'Chapters',
                        },
                        // {
                        //     count: data?.data?.quizCount ?? '0',
                        //     icon: require('../../../assets/icons/quiz_white.png'),
                        //     label: 'Quizzes',
                        //     customIconStyle: {
                        //         backgroundColor: '#FCC939',
                        //         width: 32,
                        //         height: 32,
                        //         borderRadius: 120,
                        //         justifyContent: 'center',
                        //         alignItems: 'center',
                        //     },
                        //     isWhiteIcon: true,
                        // },
                    ].map((btn, i) => (
                        <TouchableOpacity onPress={() => {
                            if (btn.count > 0) {
                                console.log(btn);
                                navigation?.navigate('libraryNotes', { 'data': btn });
                            }
                        }} key={i} style={styles.chapterButton}>
                            <View style={styles.chapterInnerView}>
                                <View style={btn.customIconStyle || null}>
                                    <Image
                                        style={btn.isWhiteIcon ? styles?.whiteIconActive : styles.chapterCircleImage}
                                        source={btn.icon}
                                    />
                                </View>
                                <Text style={[styles.chapterText, isDark && styles.chapterTextDark]}>{btn.count} {btn.label}</Text>
                            </View>
                            <Image
                                style={styles.chevronRightIcon}
                                source={require('../../../assets/icons/chevron_right_circle_colored.png')}
                            />
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={styles.savedWrapper}>
                <Text style={[styles.savedHeader, isDark && styles.savedHeaderDark]}>Recently Saved Chats</Text>
                <FlatList
                    data={recentChatData}
                    renderItem={renderSavedItem}
                    keyExtractor={(_, index) => index.toString()}
                    numColumns={2}
                    contentContainerStyle={styles.savedList}
                    showsVerticalScrollIndicator={false}
                    // ListFooterComponent={renderQuizList}
                />
            </View>
        </MainWrapper>
    );
};

// Capitalize helper
const capitalize = (str = '') => str;

const styles = responsiveStyleWrapper({
    whiteIconActive: { width: 16, height: 16 },
    main: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'flex-start',
        paddingHorizontal: 16,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    scanImage: {
        width: 33,
        height: 33,
        resizeMode: 'contain',
    },
    rightContainer: {
        flexDirection: 'row',
        gap: 16,
        alignItems: 'center',
    },
    subjectName: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        color: '#252538',
    },
    subjectNameDark: {
        color: '#fff',
    },
    menuImage: {
        width: 21,
        height: 5,
        resizeMode: 'contain',
    },
    chapterSection: {
        flexDirection: 'row',
        gap: 16,
        marginVertical: 16,
    },
    chapterImage: {
        height: 120,
        width: width / 2 - 12,
        resizeMode: 'cover',
        borderRadius: 10,
    },
    chapterCircleImage: {
        height: 32,
        width: 32,
        resizeMode: 'contain',
    },
    buttonsView: {
        flexDirection: 'column',
        gap: 16,
    },
    chapterButton: {
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 14,
        width: width / 2 - 12,
        padding: 9,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: 46,
    },
    chapterInnerView: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
    },
    chapterText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#252538',
    },
    chapterTextDark: {
        color: '#fff',
    },
    chevronRightIcon: {
        height: 15,
        width: 15,
        resizeMode: 'contain',
    },
    savedWrapper: {
        flex: 1,
    },
    savedHeader: {
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        color: '#252538',
        paddingBottom: 16,
    },
    savedHeaderDark: {
        color: '#fff',
    },
    savedList: {
        gap: 16,
    },
    savedItem: {
        width: width / 2 - 12,
        borderRadius: 17.48,
        padding: 12,
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    savedItemMargin: {
        marginRight: 16,
    },
    tagContainer: {
        backgroundColor: '#fff',
        height: 35,
        borderRadius: 17.5,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
    },
    tagContainerDark: {
        backgroundColor: '#181826',
    },
    tagText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
    },
    savedContent: {
        paddingHorizontal: 6,
    },
    dateText: {
        fontFamily: 'Lexend-Light',
        fontSize: 12,
        color: '#595963',
    },
    dateTextDark: {
        color: '#f2f2f2',
    },
    chapterTitle: {
        fontFamily: 'Lexend-SemiBold',
        fontSize: 14,
        marginTop: 4,
        color: '#252538',
    },
    chapterTitleDark: {
        color: '#fff',
    },
    detailText: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        marginTop: 4,
        color: '#595963',
        lineHeight: 16,
    },
    detailTextDark: {
        color: '#f2f2f2',
    },
    moreDetailsButton: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
        marginTop: 12,
        marginLeft: 6,
    },
    moreDetails: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        color: '#252538',
    },
    moreDetailsDark: {
        color: '#fff',
    },
    chevronSmallIcon: {
        height: 13,
        width: 13,
        resizeMode: 'contain',
        marginTop: 4,
    },
    quizTitle: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        color: '#595963',
        marginTop: 4,
    },
    quizTitleDark: {
        color: '#f2f2f2',
    },
    quizItem: {
        borderWidth: 1,
        borderColor: 'rgba(255, 127, 35, 0.3)',
        width: width / 2 - 36,
    },
});
