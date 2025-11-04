/* eslint-disable react-native/no-inline-styles */
import { useState, useEffect, useRef, Fragment, useCallback } from 'react';
import {
    View,
    Dimensions,
    Text,
    TouchableOpacity,
    Image,
    FlatList,
} from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
} from 'react-native-reanimated';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { Pagination } from '../../components/pagination/Pagination';
import { SubjectList } from '../chats/save/subjectInfo/subject/SubjectList';
import { subjectSelector } from '../../redux/selector/subject/subjectSelector';
import { subjectActions } from '../../redux/slice/subject/subjectSlice';
import { chatActions } from '../../redux/slice/chat/chatSlice';
import { chatSelector } from '../../redux/selector/chat/chatSelector';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';

const { width: screenWidth } = Dimensions.get('window');

export const Library = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const [activeIndex, setActiveIndex] = useState(0);
    const carouselRef = useRef(null);
    const [selectedSubject, setSelectedSubject] = useState();
    const [subjectModal, setSubjectModal] = useState(false);
    const dispatch = useDispatch();
    const subjectData = useSelector(subjectSelector);
    const chatData = useSelector(chatSelector);
    const [allSubjects, setAllSubjects] = useState([]);
    const [recentChatData, setRecentChatData] = useState([]);
    const navigation = useNavigation();

    useFocusEffect(
        useCallback(() => {
            dispatch(subjectActions.getAllSubjectsImage());
            return () => dispatch(subjectActions.reset());
        }, [dispatch])
    );

    useFocusEffect(
        useCallback(() => {
            dispatch(chatActions.recentChats());
            return () => dispatch(chatActions.reset());
        }, [dispatch])
    );

    useEffect(() => {
        if (chatData?.data?.rows) {
            const formattedSubjects = chatData?.data?.rows?.map(e => {
                const combinedMessages = (e?.chatData || [])
                    .map(item => item.message)
                    .join(' ')
                    .slice(0, 100);
                const formattedDate = new Date(e?.createdAt).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                });
                return {
                    subject: e?.subjectData?.subject,
                    chapterName: e?.subjectData?.chapterName,
                    message: combinedMessages,
                    date: formattedDate,
                };
            }) || [];
            console.log("recent chats",JSON.stringify(formattedSubjects))

            setRecentChatData(formattedSubjects);
        }
    }, [chatData]);

    useEffect(() => {
        console.log(subjectData);
        if (subjectData?.data?.rows) {
            if (subjectData?.data?.rows?.filter(e => e?.subjectImage)?.length > 0) {
                const formattedSubjects = subjectData?.data?.rows?.map(e => ({
                    ...e,
                    subject: e.subject,
                })) || [];

                setAllSubjects(formattedSubjects);
            }
        }
    }, [subjectData]);

    useEffect(() => {
        if (activeIndex === 0 || activeIndex > 0) {
            setSelectedSubject(allSubjects[activeIndex]?.subject);
        }
    }, [activeIndex, allSubjects]);

    const cardThemes = [
        {
            backgroundColor: 'rgba(71, 147, 255, 0.15)',
            tagColor: '#4793FF',
        },
        {
            backgroundColor: 'rgba(255, 127, 35, 0.15)',
            tagColor: '#FF7F23',
        },
        {
            backgroundColor: 'rgba(255, 203, 77, 0.15)',
            tagColor: '#FFCB4D',
        },
    ];

    const renderSavedItem = ({ item, index }) => {
        const row = Math.floor(index / 2);
        const col = index % 2;
        const diagonalIndex = (row + col) % 3;
        const theme = cardThemes[diagonalIndex];

        return (
            <TouchableOpacity
                onPress={() => {
                    navigation?.navigate('libraryChapter', { 'data': allSubjects?.find(e => e?.subject === item?.subject) });
                }}
                style={[
                    styles.savedItem,
                    col === 0 && styles.savedItemMargin,
                    { backgroundColor: theme.backgroundColor },
                ]}>
                <View>
                    <View style={[
                        styles.tagContainer,
                        isDark && styles.tagContainerDark,
                    ]}>
                        <Text style={[
                            styles.tagText,
                            // eslint-disable-next-line react-native/no-inline-styles
                            { color: isDark ? '#fff' : theme.tagColor },
                        ]} ellipsizeMode="tail" numberOfLines={1}>
                            {item?.subject}
                        </Text>
                    </View>
                    <View style={styles.savedContent}>
                        <Text style={[
                            styles.dateText,
                            isDark && styles.dateTextDark,
                        ]} ellipsizeMode="tail" numberOfLines={1}>
                            {item?.date}
                        </Text>
                        <Text style={[
                            styles.chapterTitle,
                            isDark && styles.chapterTitleDark,
                        ]} ellipsizeMode="tail" numberOfLines={1}>
                            {item?.chapterName}
                        </Text>
                        <Text style={[
                            styles.detailText,
                            isDark && styles.detailTextDark,
                        ]} numberOfLines={4} ellipsizeMode="tail">
                            {item?.message}
                        </Text>
                    </View>
                </View>
                <View
                    style={styles.moreDetailsButton}
                >
                    <Text style={[
                        styles.moreDetails,
                        isDark && styles.moreDetailsDark,
                    ]}>
                        more details
                    </Text>
                    <Image
                        source={require('../../assets/icons/chevron_right_circle.png')}
                        style={[
                            styles.chevronSmallIcon,
                            { tintColor: theme.tagColor },
                        ]}
                    />
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <MainWrapper style={styles.main} isDark={isDark}>
            {(chatData?.data?.rows?.length === 0 || subjectData?.data?.rows?.length === 0) && (!chatData?.isFetching || !subjectData?.isFetching) ?
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={[
                        styles.savedHeader,
                        isDark && styles.savedHeaderDark,
                        {
                            fontFamily: 'Lexend-Regular',
                        },
                    ]}>
                        Please save atleast one chat to view Library.
                    </Text>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('root')}
                        style={{ marginTop: 12, paddingVertical: 12, paddingHorizontal: 24, backgroundColor: isDark ? '#FF9446' : '#FF7F23', borderRadius: 8 }}
                    >
                        <Text style={{ color: '#FFFFFF', fontFamily: 'Lexend-Regular', textAlign: 'center' }}>Save Chat</Text>
                    </TouchableOpacity>
                </View>
                :
                <Fragment>
                    {allSubjects?.length > 0 ?
                        <Fragment>
                            <View style={styles.headerTextContainer}>
                                <Text style={[
                                    styles.headerText,
                                    isDark && styles.headerTextDark,
                                ]}>
                                    Select Subject
                                </Text>
                                <TouchableOpacity
                                    style={styles.selectedButton}
                                    onPress={() => { setSubjectModal(true); }}
                                >
                                    <Text style={styles.selectedText}>{selectedSubject}</Text>
                                    <Image
                                        source={
                                            isDark
                                                ? require('../../assets/icons/chevron_down_circle_dark.png')
                                                : require('../../assets/icons/chevron_down_circle.png')
                                        }
                                        style={styles.chevronIcon}
                                    />
                                </TouchableOpacity>
                                <SubjectList
                                    open={subjectModal}
                                    onClose={(v) => {
                                        if (v) {
                                            setSelectedSubject(allSubjects?.find(e => e?.subject === v)?.subject);
                                            carouselRef.current?.scrollTo({ index: allSubjects?.findIndex(e => e?.subject === v), animated: true });
                                            setSubjectModal(false);
                                        }
                                    }}
                                    selectedValue={selectedSubject}
                                />
                                {/* <DropdownListModal
                            headerText={'Select a Subject'}
                            visible={subjectModal}
                            onClose={() => setSubjectModal(false)}
                            selectedValue={selectedSubject}
                            onSelect={(v) => {
                                setSelectedSubject(allSubjects?.find(e => e?.subject === v?.label)?.subject);
                                carouselRef.current?.scrollTo({ index: allSubjects?.findIndex(e => e?.subject === v?.label), animated: true });
                                setSubjectModal(false);
                            }}
                            data={allSubjects?.map(e => {
                                return ({ 'label': e?.subject, 'value': e?.subject });
                            })}
                        /> */}
                            </View>
                            <View style={styles.container}>
                                <Carousel
                                    ref={carouselRef}
                                    width={screenWidth}
                                    height={340}
                                    autoPlay={false}
                                    data={allSubjects}
                                    onSnapToItem={setActiveIndex}
                                    modeConfig={{
                                        parallaxScrollingScale: 1,
                                        parallaxAdjacentItemScale: 1,
                                        parallaxScrollingOffset: 156,
                                    }}
                                    renderItem={({ item, index }) => (
                                        <TouchableOpacity
                                            activeOpacity={0.9}
                                            onPress={() => {
                                                if (index !== activeIndex) {
                                                    carouselRef.current?.scrollTo({ index, animated: true });
                                                }
                                                navigation?.navigate('libraryChapter', { 'data': item });
                                            }}
                                        >
                                            <CarouselCard item={item} isActive={activeIndex === index} />
                                        </TouchableOpacity>
                                    )}
                                    style={styles.carousel}
                                    mode="parallax"
                                    pagingEnabled
                                    loop
                                />
                            </View>
                            <Pagination data={allSubjects} activeIndex={activeIndex} />
                        </Fragment>
                        : null}
                    {recentChatData?.length > 0 ?
                        <View style={styles.savedWrapper}>
                            <Text style={[
                                styles.savedHeader,
                                isDark && styles.savedHeaderDark,
                            ]}>
                                Recently Saved Chats
                            </Text>
                            <FlatList
                                data={recentChatData}
                                renderItem={renderSavedItem}
                                keyExtractor={(_, index) => index.toString()}
                                numColumns={2}
                                contentContainerStyle={styles.savedList}
                                showsVerticalScrollIndicator={false}
                            />
                        </View> : null}
                </Fragment>
            }
        </MainWrapper>
    );
};

const CarouselCard = ({ item, isActive }) => {
    const borderColor = useSharedValue(isActive ? '#FF7F23' : 'rgba(165, 165, 165, 0.25)');
    const borderRadius = useSharedValue(isActive ? 25 : 8);
    const scale = useSharedValue(isActive ? 1 : 0.95);
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';

    useEffect(() => {
        borderColor.value = withTiming(isActive ? '#FF7F23' : 'rgba(165, 165, 165, 0.25)', { duration: 300 });
        borderRadius.value = withTiming(isActive ? 25 : 8, { duration: 300 });
        scale.value = withTiming(isActive ? 1 : 0.95, { duration: 300 });
    }, [borderColor, borderRadius, isActive, scale]);

    const animatedStyle = useAnimatedStyle(() => ({
        borderColor: borderColor.value,
        borderRadius: borderRadius.value,
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View style={[styles.carouselItem, animatedStyle]}>
            <Image source={{ uri: item?.subjectImage?.replace('admin', 'api') }} style={styles.itemImage} />
            <Text style={[
                styles.itemTitle,
                isDark && styles.itemTitleDark,
            ]}>
                {item?.subject}
            </Text>
            <View style={styles.metaRow}>
                <MetaItem icon={require('../../assets/icons/chapter.png')} label={`${item?.chapterCount ?? '0'} Chapters`} />
                {/* <MetaItem icon={require('../../assets/icons/quiz.png')} label={`${item?.quizCount ?? '0'} Quizzes`} /> */}
            </View>
        </Animated.View>
    );
};

const MetaItem = ({ icon, label }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    return (
        <View style={styles.metaItem}>
            <Image source={icon} style={styles.metaIcon} />
            <Text style={[
                styles.metaText,
                isDark && styles.metaTextDark,
            ]}>
                {label}
            </Text>
        </View>
    );
};

const styles = responsiveStyleWrapper({
    main: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'flex-start',
        gap: 16,
        paddingHorizontal: 0,
    },
    headerTextContainer: {
        alignItems: 'center',
        padding: 16,
        gap: 16,
    },
    headerText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        textAlign: 'center',
        color: '#252538',
    },
    headerTextDark: {
        color: '#fff',
    },
    selectedButton: {
        height: 42,
        //width: 163,
        borderWidth: 1.25,
        borderColor: '#FF7F23',
        borderRadius: 27,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingRight: 14,
        paddingLeft: 18,
    },
    selectedText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        color: '#FF7F23',
    },
    chevronIcon: {
        height: 21,
        width: 21,
        resizeMode: 'contain',
        marginLeft:4
    },
    container: {},
    carousel: {
        height: 225,
    },
    carouselItem: {
        width: '55%',
        borderWidth: 1.5,
        padding: 14,
        alignSelf: 'center',
    },
    itemImage: {
        height: 110,
        width: '100%',
        borderRadius: 10,
        resizeMode: 'cover',
    },
    itemTitle: {
        textAlign: 'center',
        marginTop: 12,
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        color: '#252538',
    },
    itemTitleDark: {
        color: '#fff',
    },
    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 12,
    },
    metaItem: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
    },
    metaIcon: {
        height: 12,
        width: 10,
        resizeMode: 'contain',
    },
    metaText: {
        fontFamily: 'Lexend-Light',
        fontSize: 12,
        color: '#252538',
    },
    metaTextDark: {
        color: '#f2f2f2',
    },
    savedWrapper: {
        paddingHorizontal: 16,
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
        paddingBottom: 120,
        gap: 16,
    },
    savedItem: {
        width: screenWidth / 2 - 12,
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
        marginTop: 6,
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
    moreDetails: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        color: '#252538',
    },
    moreDetailsDark: {
        color: '#fff',
    },
    moreDetailsButton: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
        marginTop: 12,
        marginLeft: 6,
    },
    chevronSmallIcon: {
        height: 13,
        width: 13,
        resizeMode: 'contain',
        marginTop: 4,
    },
});
