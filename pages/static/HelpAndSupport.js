/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import RenderHTML from 'react-native-render-html';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { staticSelector } from '../../redux/selector/static/staticSelector';
import { staticActions } from '../../redux/slice/static/staticSlice';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { BackButton } from '../../components/button/BackButton';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

export const HelpAndSupport = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const dispatch = useDispatch();
    const staticData = useSelector(staticSelector);
    const [data, setData] = useState();
    const scrollRef = useRef(null);
    const [isBottomReached, setIsBottomReached] = useState(false);
    const [isContentScrollable, setIsContentScrollable] = useState(false);

    useEffect(() => {
        dispatch(staticActions.terms({ type: 'help_and_support' }));
        return () => dispatch(staticActions.reset());
    }, [dispatch]);

    useEffect(() => {
        if (
            staticData?.data?.data &&
            staticData?.data?.data instanceof Array &&
            staticData?.data?.data?.length > 0
        ) {
            setData(staticData?.data?.data[0]?.description);
        }
    }, [staticData]);

    const handleScrollToBottom = () => {
        scrollRef?.current?.scrollToEnd({ animated: true });
    };

    const handleScroll = (event) => {
        const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
        const isBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 10;
        setIsBottomReached(isBottom);

        // Check if content is scrollable
        const isScrollable = contentSize.height > layoutMeasurement.height;
        setIsContentScrollable(isScrollable);
    };

    const handleContentSizeChange = (contentWidth, contentHeight) => {
        // Get the height of the ScrollView container
        scrollRef.current.measure((x, y, scrollViewWidth, scrollViewHeight) => {
            const isScrollable = contentHeight > scrollViewHeight;
            setIsContentScrollable(isScrollable);
        });
    };

    // Dark mode styles
    const darkHtmlTagsStyles = {
        ...htmlTagsStyles,
        h1: { ...htmlTagsStyles.h1, color: '#F2F2F2' },
        h2: { ...htmlTagsStyles.h2, color: '#F2F2F2' },
        h3: { ...htmlTagsStyles.h3, color: '#F2F2F2' },
        h4: { ...htmlTagsStyles.h4, color: '#F2F2F2' },
        h5: { ...htmlTagsStyles.h5, color: '#F2F2F2' },
        h6: { ...htmlTagsStyles.h6, color: '#F2F2F2' },
        p: { ...htmlTagsStyles.p, color: '#F2F2F2' },
        strong: { ...htmlTagsStyles.strong, color: '#F2F2F2' },
        em: { ...htmlTagsStyles.em, color: '#F2F2F2' },
        blockquote: { ...htmlTagsStyles.blockquote, backgroundColor: '#333333', borderLeftColor: '#555' },
        code: { ...htmlTagsStyles.code, backgroundColor: '#444', color: '#F2F2F2' },
        pre: { ...htmlTagsStyles.pre, backgroundColor: '#444', color: '#F2F2F2' },
        a: { ...htmlTagsStyles.a, color: '#4DABF7' },
        li: { ...htmlTagsStyles.li, color: '#F2F2F2' },
        ul: { ...htmlTagsStyles.ul, color: '#F2F2F2' },
        ol: { ...htmlTagsStyles.ol, color: '#F2F2F2' },
        hr: { ...htmlTagsStyles.hr, borderBottomColor: '#555' },
        th: { ...htmlTagsStyles.th, color: '#F2F2F2' },
        td: { ...htmlTagsStyles.td, color: '#F2F2F2' },
    };

    const darkFloatingButtonStyles = StyleSheet.create({
        buttonContainer: {
            ...floatingButtonStyles.buttonContainer,
            backgroundColor: 'transparent',
        },
        button: {
            ...floatingButtonStyles.button,
            backgroundColor: '#2F2F3F',
            borderColor: 'rgba(255, 127, 35, 0.25)',
            elevation: 1,
            shadowColor: '#f2f2f2',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
        },
        buttonText: {
            ...floatingButtonStyles.buttonText,
            color: '#F2F2F2',
        },
    });

    const currentHtmlStyles = isDark ? darkHtmlTagsStyles : htmlTagsStyles;
    const currentFloatingStyles = isDark ? darkFloatingButtonStyles : floatingButtonStyles;

    return (
        <MainWrapper isDark={isDark} style={styles?.main}>
            <View style={[styles?.headerContainer]}>
                <BackButton isDark={isDark} />
                <Text style={[styles.headerText, isDark && { color: '#FFFFFF' }]}>Help & Support</Text>
            </View>

            <View style={{ flex: 1 }}>
                <ScrollView
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                    onContentSizeChange={handleContentSizeChange}
                    ref={scrollRef}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 80 }}
                >
                    <RenderHTML
                        contentWidth={width - 32}
                        source={{ html: data }}
                        tagsStyles={currentHtmlStyles}
                        systemFonts={['Lexend-Light', 'Lexend-Medium', 'Lexend-Bold', 'Lexend-SemiBold']}
                    />
                </ScrollView>
                {!isBottomReached && isContentScrollable && data &&
                    <LinearGradient
                        colors={isDark
                            ? ['rgba(24,24,38,0)', 'rgba(24,24,38,1)']
                            : ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 1)']}
                        style={currentFloatingStyles.buttonContainer}
                    >
                        <TouchableOpacity
                            onPress={handleScrollToBottom}
                            style={currentFloatingStyles.button}
                            activeOpacity={0.8}
                        >
                            <Text style={currentFloatingStyles.buttonText}>Scroll to bottom</Text>
                        </TouchableOpacity>
                    </LinearGradient>
                }
            </View>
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
        alignItems: 'center',
        gap: 12,
        padding: 16,
    },
    headerText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        color: '#252538',
    },
});

const floatingButtonStyles = StyleSheet.create({
    buttonContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingVertical: 24,
        height: 393,
    },
    button: {
        backgroundColor: '#fff',
        paddingVertical: 8,
        paddingHorizontal: 17,
        borderRadius: 18,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: 'rgba(255, 127, 35, 0.5)',
    },
    buttonText: {
        color: '#292929',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
});

export const htmlTagsStyles = {
    h1: {
        fontSize: 28,
        fontFamily: 'Lexend-Bold',
        marginBottom: 12,
        color: '#595963',
    },
    h2: {
        fontSize: 24,
        fontFamily: 'Lexend-Bold',
        marginBottom: 10,
        color: '#595963',
    },
    h3: {
        fontSize: 20,
        fontFamily: 'Lexend-Medium',
        marginBottom: 8,
        color: '#595963',
    },
    h4: {
        fontFamily: 'Lexend-Medium',
        fontSize: 18,
        marginBottom: 12,
    },
    h5: {
        fontFamily: 'Lexend-Medium',
        fontSize: 16,
        marginBottom: 12,
        color: '#595963',
    },
    h6: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#595963',
    },
    p: {
        fontSize: 16,
        fontFamily: 'Lexend-Light',
        color: '#595963',
        lineHeight: 20,
    },
    strong: {
        fontFamily: 'Lexend-Medium',
        fontWeight: '500',
        color: '#595963',
    },
    em: {
        fontStyle: 'italic',
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    blockquote: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#f0f0f0',
        borderLeftWidth: 4,
        borderLeftColor: '#ccc',
        marginVertical: 8,
        fontFamily: 'Lexend-Light',
    },
    code: {
        backgroundColor: '#eee',
        padding: 4,
        borderRadius: 4,
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    pre: {
        backgroundColor: '#eee',
        padding: 8,
        borderRadius: 4,
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    a: {
        color: '#007AFF',
        fontFamily: 'Lexend-Light',
    },
    li: {
        fontFamily: 'Lexend-Light',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        color: '#595963',
    },
    ul: {
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    ol: {
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    hr: {
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        marginBottom: 12,
        fontFamily: 'Lexend-Light',
    },
    th: {
        fontFamily: 'Lexend-Bold',
        padding: 8,
        color: '#595963',
    },
    td: {
        fontFamily: 'Lexend-Light',
        padding: 8,
        color: '#595963',
    },
};
