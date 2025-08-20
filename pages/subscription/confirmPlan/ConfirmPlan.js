/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Animated,
    Image,
    Platform,
    UIManager,
} from 'react-native';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { BackButton } from '../../../components/button/BackButton';
import { useNavigation } from '@react-navigation/native';
import { subscriptionSelector } from '../../../redux/selector/subscription/subscriptionSelector';
import { subscriptionActions } from '../../../redux/slice/subscription/subscriptionSlice';
import Toast from 'react-native-toast-message';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width } = Dimensions.get('window');

const getFrequencyLabel = (frequency) => {
    switch (frequency) {
        case 'monthly': return 'month';
        case 'quarterly': return '3 months';
        case 'half-yearly': return '6 months';
        case 'yearly': return 'year';
        default: return frequency;
    }
};

const Card = React.memo(({ data, onPress, isDark }) => {
    const [isExpanded] = useState(false);
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const heightAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(rotateAnim, {
            toValue: isExpanded ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();

        Animated.timing(heightAnim, {
            toValue: isExpanded ? 1 : 0,
            duration: 200,
            useNativeDriver: false,
        }).start();
    }, [heightAnim, isExpanded, rotateAnim]);

    return (
        <View
            onPress={onPress}
            style={({ pressed }) => [
                styles.cardContainer,
                {
                    backgroundColor: isDark ? '#2F2F3F' : '#fff',
                    transform: [{ scale: pressed ? 0.99 : 1 }],
                },
            ]}
        >
            <View style={styles.cardHeader}>
                <View style={styles.cardContent}>
                    <View style={styles.cardTitleRow}>
                        <Text style={[styles.cardTitle, isDark && { color: '#fff' }]}>{data?.title}</Text>
                    </View>

                    <View style={styles.priceContainer}>
                        <Text style={[styles.priceText, isDark && { color: '#fff' }]}>₹{data?.price}</Text>
                        <Text style={[styles.pricePeriod, isDark && { color: '#fff' }]}>
                            /{getFrequencyLabel(data?.frequency)}
                        </Text>
                    </View>

                    <Text
                        style={[styles.cardDesc, isDark && { color: '#F2F2F2' }]}
                    // numberOfLines={1}
                    // ellipsizeMode="tail"
                    >
                        {data?.description}
                    </Text>

                    <Animated.View style={[styles.featuresContainer, { height: 'auto' }, isDark && { backgroundColor: '#2F2F3F' }]}>
                        {data?.features?.map((feature, index) => (
                            <View key={`feature-${index}`} style={styles.featureItem}>
                                <Image
                                    style={styles.featureIcon}
                                    source={isDark ? require('../../../assets/icons/subscription_feature_dark.png') : require('../../../assets/icons/subscription_feature.png')}
                                />
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={[styles.featureText, isDark && { color: '#F2F2F2' }]}
                                >
                                    {feature}
                                </Text>
                            </View>
                        ))}
                    </Animated.View>
                </View>
            </View>
        </View>
    );
});

export const ConfirmPlan = ({ route }) => {
    const { data } = route?.params;
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const [activeTab] = useState('Monthly');
    const translateX = useRef(new Animated.Value(0)).current;
    const navigation = useNavigation();
    const tabWidth = (width * 0.65) / 2 + 1;
    const dispatch = useDispatch();
    const subscriptionData = useSelector(subscriptionSelector);
    const onPurchase = () => {
        dispatch(subscriptionActions.purchase({ 'subscriptionId': data?.id }));
        console.log({ 'subscriptionId': data?.id });
    };

    useEffect(() => {
        console.log(subscriptionData);
        if (subscriptionData?.data?.message && !subscriptionData?.data?.rows) {
            if (subscriptionData?.data?.status) {
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: subscriptionData?.data?.message,
                    visibilityTime: 2000,
                    onHide: () => navigation.navigate('paymentSuccess', { 'data': data }),
                });
                dispatch(subscriptionActions.reset());
            } else {
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: subscriptionData?.data?.message,
                    visibilityTime: 2000,
                });
                dispatch(subscriptionActions.reset());
            }
        }
    }, [data, dispatch, navigation, subscriptionData]);

    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.rightContainer}>
                <BackButton />
                <Text style={[styles.headerText, isDark && styles.headerTextDark]}>Confirm Plan</Text>
            </View>
            <View style={{ flex: 1, marginTop: 6 }}>
                <Card data={data} isDark={isDark} />
                <View style={{ borderWidth: 1, borderColor: isDark ? '#FF9446' : '#FF7F23', backgroundColor: isDark ? '#2F2F3F' : '#FFFFFF', borderRadius: 25, paddingTop: 16, marginHorizontal: 12 }}>
                    <View style={{ paddingHorizontal: 21, paddingBottom: 16 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                            <View>
                                <Text style={{ color: isDark ? '#FFFFFF' : '#000000', fontFamily: 'Lexend-SemiBold', fontSize: 14 }}>Total Billing</Text>
                                <Text style={{ color: isDark ? '#F2F2F2' : '#292929', fontFamily: 'Lexend-Light', fontSize: 14 }}>₹{data?.price}/{getFrequencyLabel(data?.frequency)}</Text>
                            </View>
                            <View style={{ flexDirection: 'column', alignItems: 'flex-end' }}>
                                <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 24, color: isDark ? '#FFFFFF' : '#000000' }}>₹{data?.price}</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                    <Image style={{ height: 11, width: 11, resizeMode: 'cover' }} source={isDark ? require('../../../assets/icons/info_dark.png') : require('../../../assets/icons/info.png')} />
                                    <Text style={{ color: isDark ? '#F2F2F2' : '#292929', fontFamily: 'Lexend-Light', fontSize: 12 }}>view summary</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                    <View style={{ height: 1, width: '100%', backgroundColor: isDark ? '#FF9446' : '#FF7F23' }} />
                    <View style={{ paddingHorizontal: 21, paddingVertical: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                            <Image style={{ width: 24, height: 14.17, resizeMode: 'cover' }} source={isDark ? require('../../../assets/icons/apply_coupon_dark.png') : require('../../../assets/icons/apply_coupon.png')} />
                            <Text style={{ color: isDark ? '#FFFFFF' : '#292929', fontFamily: 'Lexend-Regular', fontSize: 14 }}>Apply Coupon</Text>
                        </View>
                        <View>
                            <Image style={{ height: 14.89, width: 14.89, resizeMode: 'cover' }} source={isDark ? require('../../../assets/icons/colored_chevron_bottom_dark.png') : require('../../../assets/icons/colored_chevron_bottom.png')} />
                        </View>
                    </View>
                </View>
            </View>
            <View style={{ backgroundColor: isDark ? '#181826' : '#fff', position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 64, paddingVertical: 32, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                <TouchableOpacity onPress={onPurchase} style={{ height: 50, width: width / 2, justifyContent: 'center', alignItems: 'center', backgroundColor: isDark ? '#FF9446' : '#FF7F23', borderRadius: 28 }}>
                    <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 15, color: '#FFFFFF' }}>Continue</Text>
                </TouchableOpacity>
            </View>
        </MainWrapper>
    );
};

const styles = StyleSheet.create({
    main: {
        flex: 1,
        paddingHorizontal: 16,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        color: '#252538',
    },
    headerTextDark: {
        color: '#fff',
    },
    rightContainer: {
        flexDirection: 'row',
        gap: 16,
        alignItems: 'center',
    },
    titleContainer: {
        marginVertical: 24,
        gap: 4,
    },
    title: {
        fontFamily: 'Lexend-SemiBold',
        fontSize: 24,
        color: '#252538',
        textAlign: 'center',
    },
    subtitle: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#595963',
        textAlign: 'center',
    },
    tabContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingBottom: 12,
    },
    tabBar: {
        width: width * 0.65,
        height: 41,
        padding: 3,
        borderRadius: 21,
        backgroundColor: '#F5F5F5',
        flexDirection: 'row',
        alignItems: 'center',
        position: 'relative',
    },
    activeTabIndicator: {
        position: 'absolute',
        width: (width * 0.65) / 2 - 6,
        height: 35,
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
    },
    tabButton: {
        width: (width * 0.65) / 2,
        height: 35,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
    },
    tabText: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        marginTop: 0,
        color: '#252538',
    },
    activeTabText: {
        fontFamily: 'Lexend-Medium',
        color: '#FF7F23',
    },
    scrollContainer: {
        marginTop: 12,
        paddingHorizontal: 12,
        paddingBottom: 240,
        gap: 24,
    },
    cardContainer: {
        borderWidth: 1,
        borderRadius: 18,
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        padding: 16,
    },
    radioButton: {
        borderWidth: 1.5,
        height: 18,
        width: 18,
        borderRadius: 120,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    radioButtonSelected: {
        borderColor: '#FA6900',
    },
    radioButtonInner: {
        backgroundColor: '#FA6900',
        width: 8,
        height: 8,
        borderRadius: 120,
    },
    cardContent: {
        flex: 1,
    },
    cardTitleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    cardTitle: {
        fontFamily: 'Lexend-SemiBold',
        fontSize: 16,
        color: '#252538',
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        marginTop: 4,
    },
    priceText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 32,
        color: '#252538',
    },
    pricePeriod: {
        fontFamily: 'Lexend-Light',
        fontSize: 16,
        color: '#252538',
        marginLeft: 4,
    },
    cardDesc: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        color: '#252538',
        marginTop: 4,
    },
    featuresContainer: {
        overflow: 'hidden',
        marginTop: 12,
        backgroundColor: 'rgba(255, 246, 231, 0.5)',
        borderRadius: 18,
        padding: 18,
        paddingTop: 4,
        paddingHorizontal: 18,
        marginHorizontal: -8,
    },
    featureItem: {
        marginTop: 8,
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
    },
    featureIcon: {
        height: 14,
        width: 14,
        resizeMode: 'cover',
    },
    featureText: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        color: '#25272D',
        flex: 1,
    },
    cardDivider: {
        borderBottomWidth: 1,
        borderColor: '#C4C4C4',
    },
    moreDetailsButton: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingVertical: 8,
        paddingHorizontal: 16,
        alignItems: 'center',
        gap: 12,
    },
    moreDetailsText: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        color: '#252538',
        lineHeight: 18,
    },
    chevronIcon: {
        height: 14.89,
        width: 14.89,
    },
});
