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

    useEffect(() => {
        dispatch(staticActions.terms({ type: 'help_support' }));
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
        const isBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 10; // adjust 10 for padding
        setIsBottomReached(isBottom);
    };

    return (
        <MainWrapper isDark={isDark} style={styles?.main}>
            <View style={styles?.headerContainer}>
                <BackButton />
                <Text style={styles.headerText}>Help & Support</Text>
            </View>

            <View style={{ flex: 1 }}>
                <ScrollView
                    onScroll={handleScroll}
                    ref={scrollRef}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 80 }}
                >
                    <RenderHTML
                        contentWidth={width - 32}
                        source={{ html: data?.concat(data) }}
                        tagsStyles={htmlTagsStyles}
                        systemFonts={['Lexend-Light', 'Lexend-Medium', 'Lexend-Bold', 'Lexend-SemiBold']}
                    />
                </ScrollView>
                {!isBottomReached && data &&
                    <LinearGradient
                        colors={['rgba(255,255,255,0)', 'rgba(255,255,255,1)']}
                        style={floatingButtonStyles.buttonContainer}
                    >
                        <TouchableOpacity
                            onPress={handleScrollToBottom}
                            style={floatingButtonStyles.button}
                            activeOpacity={0.8}
                        >
                            <Text style={floatingButtonStyles.buttonText}>Scroll to bottom</Text>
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
        backgroundColor: '#F5F5F5',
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

