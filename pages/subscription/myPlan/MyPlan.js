/* eslint-disable react-native/no-inline-styles */
import { Fragment, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Image,
    Platform,
    UIManager,
    ScrollView,
} from 'react-native';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { BackButton } from '../../../components/button/BackButton';
import { useNavigation } from '@react-navigation/native';
import { subscriptionSelector } from '../../../redux/selector/subscription/subscriptionSelector';
import { subscriptionActions } from '../../../redux/slice/subscription/subscriptionSlice';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width } = Dimensions.get('window');

export const MyPlan = ({ route }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const subscriptionData = useSelector(subscriptionSelector);

    useEffect(() => {
        dispatch(subscriptionActions.activePlan());
        return () => dispatch(subscriptionActions.reset());
    }, [dispatch]);
    const [currentSubscription, setCurrentSubscription] = useState();
    const [subscriptionDetails, setSubscriptionDetails] = useState();
    const [, setFeatures] = useState([]);

    useEffect(() => {
        console.log(subscriptionData);
        if (subscriptionData?.data?.data) {
            setCurrentSubscription(subscriptionData?.data?.data);
            setSubscriptionDetails(subscriptionData?.data?.data?.Subscription);
            setFeatures(subscriptionData?.data?.data?.Subscription?.features);
        }
    }, [subscriptionData]);
    function formatNumber(num = 0) {
        if (num) {
            if (num >= 1e9) {
                return (num / 1e9).toFixed(2).replace(/\.0$/, '') + 'B';
            }
            if (num >= 1e6) {
                return (num / 1e6).toFixed(2).replace(/\.0$/, '') + 'M';
            }
            if (num >= 1e3) {
                return (num / 1e3).toFixed(2).replace(/\.0$/, '') + 'k';
            }
        }
        return num.toString();
    }

    function formatStorageSize(sizeInMB = 0) {
        return sizeInMB + 'gb';
    }

    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.rightContainer}>
                <BackButton />
                <Text style={[styles.headerText, isDark && styles.headerTextDark]}>My Plan</Text>
            </View>

            {currentSubscription ? (
                <View style={{ flex: 1 }}>
                    <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 200, flexGrow: 1 }}>
                        <View style={{ marginVertical: 24, gap: 12, flexDirection: 'column' }}>
                            <Text style={{ fontFamily: 'Lexend-SemiBold', fontSize: 24, color: isDark ? '#fff' : '#252538', textAlign: 'center' }}>Current Plan</Text>
                            <TouchableOpacity style={{ borderWidth: 1.25, borderColor: '#FF7F23', height: 50, borderRadius: 27, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginHorizontal: 'auto', gap: 12, paddingHorizontal: 12 }}>
                                <Text style={{ color: '#FF7F23', fontFamily: 'Lexend-Medium', fontSize: 15, maxWidth: '80%' }} numberOfLines={1} ellipsizeMode="tail">{subscriptionDetails?.title}</Text>
                                <Image source={require('../../../assets/icons/star.png')} style={{ height: 30, width: 30 }} />
                            </TouchableOpacity>
                            <Text style={{ textAlign: 'center', fontFamily: 'Lexend-Light', fontSize: 13, color: isDark ? '#F2F2F2' : '#312F34' }}>
                                Plan is expiring on <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 14 }}>{new Date(currentSubscription?.expireDate).toLocaleDateString('en-GB').split('/').map((v, i) => i === 2 ? v.slice(-2) : v).join('/')}</Text>
                            </Text>
                        </View>
                        <View style={{ backgroundColor: isDark ? '#2F2F3F' : 'rgba(255, 246, 231, 0.5)', borderRadius: 18, borderWidth: 1, borderColor: isDark ? 'rgba(165, 165, 165, 0.25)' : 'transparent', padding: 19, flexDirection: 'column', gap: 12 }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text style={{ fontFamily: 'Lexend-Light', fontSize: 13, color: isDark ? '#F2F2F2' : '#312F34' }}>Tokens Balance</Text>
                                <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 14, color: isDark ? '#F2F2F2' : '#312F34' }}>{formatNumber(currentSubscription?.tokensBalance)}/{formatNumber(subscriptionDetails?.tokensBalance)}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text style={{ fontFamily: 'Lexend-Light', fontSize: 13, color: isDark ? '#F2F2F2' : '#312F34' }}>Storage</Text>
                                <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 14, color: isDark ? '#F2F2F2' : '#312F34' }}>{formatStorageSize(currentSubscription?.storage)}/{formatStorageSize(subscriptionDetails?.storage)}</Text>
                            </View>
                            {subscriptionDetails?.features ? <View style={{ flexDirection: 'column', gap: 6 }}>
                                <Text style={{ fontFamily: 'Lexend-Light', fontSize: 13, color: isDark ? '#F2F2F2' : '#312F34' }}>Features</Text>
                                <View style={{ flexDirection: 'column', gap: 4 }}>
                                    {subscriptionDetails?.features?.map((e, i) => {
                                        return (
                                            <View key={i} style={{
                                                flexDirection: 'row',
                                                gap: 8,
                                                alignItems: 'center',
                                            }}>
                                                <Image
                                                    style={styles.featureIcon}
                                                    source={isDark ? require('../../../assets/icons/subscription_feature_dark.png') : require('../../../assets/icons/subscription_feature.png')}
                                                />
                                                <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 12, color: isDark ? '#F2F2F2' : '#312F34' }} numberOfLines={1} ellipsizeMode="tail">{e}</Text>
                                            </View>
                                        );
                                    })}
                                </View>
                            </View> : null}
                        </View>
                        <View style={{ flex: 1, marginTop: 16 }}>
                            <View style={{ borderWidth: 1, borderColor: isDark ? '#FF9446' : '#FF7F23', backgroundColor: isDark ? '#2F2F3F' : '#FFFFFF', borderRadius: 25, paddingTop: 16 }}>
                                <View style={{ paddingHorizontal: 21, paddingBottom: 16 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Text style={{ color: isDark ? '#FFFFFF' : '#000000', fontFamily: 'Lexend-SemiBold', fontSize: 14 }}>Total Billing</Text>
                                        <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 24, color: isDark ? '#FFFFFF' : '#000000' }}>
                                            ₹{subscriptionDetails?.price}
                                        </Text>
                                    </View>
                                    <View style={{ marginBottom: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Text style={{ color: isDark ? '#F2F2F2' : isDark ? '#f2f2f2' : '#292929', fontFamily: 'Lexend-Light', fontSize: 14 }}>Payment frequency</Text>
                                        <Text style={{ color: isDark ? '#F2F2F2' : isDark ? '#f2f2f2' : '#292929', fontFamily: 'Lexend-Light', fontSize: 12 }}>{subscriptionDetails?.frequency}</Text>
                                    </View>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Text style={{ color: isDark ? '#F2F2F2' : isDark ? '#f2f2f2' : '#292929', fontFamily: 'Lexend-Light', fontSize: 14 }}>The plan will auto renew on</Text>
                                        <Text style={{ color: isDark ? '#F2F2F2' : isDark ? '#f2f2f2' : '#292929', fontFamily: 'Lexend-Light', fontSize: 14 }}>
                                            {new Date(currentSubscription?.expireDate).toLocaleDateString('en-GB').split('/').map((v, i) => i === 2 ? v.slice(-2) : v).join('/')}
                                        </Text>
                                    </View>
                                </View>
                                <View style={{ height: 1, width: '100%', backgroundColor: isDark ? '#FF9446' : '#FF7F23' }} />
                                <View style={{ paddingHorizontal: 21, paddingVertical: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                                        <Text style={{ color: isDark ? '#FFFFFF' : '#292929', fontFamily: 'Lexend-Regular', fontSize: 14 }}>Stop AutoPay</Text>
                                    </View>
                                    <View>
                                        <Image style={{ height: 14.89, width: 14.89, resizeMode: 'cover', transform: [{ rotate: '-90deg' }] }} source={isDark ? require('../../../assets/icons/colored_chevron_bottom_dark.png') : require('../../../assets/icons/colored_chevron_bottom.png')} />
                                    </View>
                                </View>
                            </View>
                        </View>
                    </ScrollView>
                </View>
            ) : (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: isDark ? '#FFFFFF' : '#000000', fontFamily: 'Lexend-Medium', fontSize: 16 }}>
                        No active subscription found
                    </Text>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('plans')}
                        style={{ marginTop: 20, padding: 15, backgroundColor: isDark ? '#FF9446' : '#FF7F23', borderRadius: 8 }}
                    >
                        <Text style={{ color: '#FFFFFF', fontFamily: 'Lexend-Medium' }}>Browse Plans</Text>
                    </TouchableOpacity>
                </View>
            )}

            {currentSubscription && (
                <View style={{ backgroundColor: isDark ? '#181826' : '#fff', position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 64, paddingVertical: 32, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                    <TouchableOpacity onPress={() => navigation.navigate('plans')} style={{ height: 50, width: width / 2, justifyContent: 'center', alignItems: 'center', backgroundColor: isDark ? '#FF9446' : '#FF7F23', borderRadius: 28 }}>
                        <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 15, color: '#FFFFFF' }}>Upgrade Plan</Text>
                    </TouchableOpacity>
                </View>
            )}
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
