/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Animated,
    Pressable,
    Image,
    ScrollView,
    LayoutAnimation,
    Platform,
    UIManager,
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

const Card = React.memo(({ data, onPress, selected = false, isDark }) => {
    const [isExpanded, setIsExpanded] = useState(false);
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

    const rotate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
    });

    const contentHeight = heightAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, data.features.length * 30], // Approximate height based on number of features
    });

    const toggleExpand = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsExpanded(!isExpanded);
    };

    // Determine offer text based on frequency
    const offerText = useMemo(() => {
        if (data.frequency === 'yearly') { return 'Best value'; }
        if (data.frequency === 'quarterly') { return 'Save 15%'; }
        if (data.frequency === 'half_yearly') { return 'Save 25%'; }
        if (data.title === 'Pro') { return 'Popular'; }
        return '';
    }, [data.frequency, data.title]);

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.cardContainer,
                {
                    backgroundColor: isDark ? '#2F2F3F' : '#fff',
                    borderColor: selected ? isDark ? '#FF9446' : '#FA6900' : isDark ? 'rgba(165, 165, 165, 0.25)' : '#C4C4C4',
                    opacity: pressed ? 0.9 : 1,
                    transform: [{ scale: pressed ? 0.99 : 1 }],
                },
            ]}
        >
            <View style={styles.cardHeader}>
                <View style={[
                    styles.radioButton,
                    selected && styles.radioButtonSelected,
                    { borderColor: selected ? isDark ? '#FF9446' : '#FA6900' : isDark ? 'rgba(165, 165, 165, 0.25)' : '#C4C4C4' },
                ]}>
                    {selected && <View style={[styles.radioButtonInner, isDark && { backgroundColor: '#FF9446' }]} />}
                </View>
                <View style={styles.cardContent}>
                    <View style={styles.cardTitleRow}>
                        <Text style={[styles.cardTitle, isDark && { color: '#fff' }]}>{data.title}</Text>
                        {offerText && <View style={[styles.offerBadge, isDark && { backgroundColor: '#FF9446' }]}>
                            <Text style={styles.offerText}>{offerText}</Text>
                        </View>}
                    </View>

                    <View style={styles.priceContainer}>
                        <Text style={[styles.priceText, isDark && { color: '#fff' }]}>₹{data.price}</Text>
                        <Text style={[styles.pricePeriod, isDark && { color: '#fff' }]}>
                            /{getFrequencyLabel(data.frequency)}
                        </Text>
                    </View>

                    <Text
                        style={[styles.cardDesc, isDark && { color: '#F2F2F2' }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {data.description}
                    </Text>

                    <Animated.View style={[styles.featuresContainer, { height: contentHeight }]}>
                        {data.features.map((feature, index) => (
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

            <View style={[styles.cardDivider, isDark && { borderColor: 'rgba(165, 165, 165, 0.25)' }]} />

            <TouchableOpacity
                onPress={toggleExpand}
                style={styles.moreDetailsButton}
                activeOpacity={0.7}
            >
                <Text style={[styles.moreDetailsText, isDark && { color: '#F2F2F2' }]}>
                    {isExpanded ? 'less' : 'more'} details
                </Text>
                <Animated.Image
                    style={[styles.chevronIcon, { transform: [{ rotate }] }]}
                    source={isDark ? require('../../../assets/icons/colored_chevron_bottom_dark.png') : require('../../../assets/icons/colored_chevron_bottom.png')}
                />
            </TouchableOpacity>
        </Pressable>
    );
});

const getFrequencyLabel = (frequency) => {
    switch (frequency) {
        case 'monthly': return 'month';
        case 'quarterly': return '3 months';
        case 'half_yearly': return '6 months';
        case 'yearly': return 'year';
        default: return frequency;
    }
};

export const Plans = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const [activeTab, setActiveTab] = useState('Monthly');
    const [selectedPlan, setSelectedPlan] = useState(null);
    const translateX = useRef(new Animated.Value(0)).current;
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const subscriptionData = useSelector(subscriptionSelector);

    const tabs = ['Monthly', 'Quarterly', 'Half Yearly', 'Yearly'];
    const tabWidth = (width / tabs.length) - 8;

    // Filter plans based on active tab
    const filteredPlans = useMemo(() => {
        if (!subscriptionData?.data?.rows) { return []; }

        return subscriptionData?.data?.rows?.filter(plan => {
            if (!plan.isActive) { return false; }
            if (plan?.isActiveForThisUser) {
                setSelectedPlan(plan?.id);
            }

            switch (activeTab) {
                case 'Monthly': return plan.frequency === 'monthly';
                case 'Quarterly': return plan.frequency === 'quarterly';
                case 'Half Yearly': return plan.frequency === 'half_yearly';
                case 'Yearly': return plan.frequency === 'yearly';
                default: return false;
            }
        });
    }, [activeTab, subscriptionData]);

    useEffect(() => {
        // Calculate the translateX value based on active tab index
        const tabIndex = tabs.indexOf(activeTab);
        const toValue = tabIndex * tabWidth;

        Animated.spring(translateX, {
            toValue,
            useNativeDriver: true,
            bounciness: 0,
        }).start();
    }, [activeTab, tabWidth, tabs, translateX]);

    const handlePlanSelect = (id) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
        setSelectedPlan(id);
    };

    useEffect(() => {
        dispatch(subscriptionActions.getAll({ 'page': 1, 'limit': 100 }));
        return () => dispatch(subscriptionActions.reset());
    }, [dispatch]);

    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.headerContainer}>
                <View style={styles.rightContainer}>
                    <BackButton />
                </View>
            </View>

            <View style={styles.titleContainer}>
                <Text style={[styles.title, isDark && { color: '#fff' }]}>
                    Select A Plan
                </Text>
                <Text style={[styles.subtitle, isDark && { color: '#f2f2f2' }]}>
                    Choose a plan that suits you the best
                </Text>
            </View>

            <View style={styles.tabContainer}>
                <View style={[styles.tabBar, isDark && { backgroundColor: '#2F2F3F' }]}>
                    <Animated.View
                        style={[
                            styles.activeTabIndicator,
                            isDark && { backgroundColor: 'rgba(255,255,255,0.25)' },
                            {
                                width: tabWidth - 6,
                                transform: [{ translateX }],
                            },
                        ]}
                    />
                    {tabs.map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tabButton, { width: tabWidth }]}
                            onPress={() => {
                                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                                setActiveTab(tab);
                                setSelectedPlan(filteredPlans?.find(e => e?.isActiveForThisUser === true)?.id ?? null);
                            }}
                            activeOpacity={0.8}
                        >
                            <Text style={[
                                styles.tabText,
                                activeTab === tab && styles.activeTabText,
                                activeTab === tab && isDark && { color: '#FF9446' },
                                !(activeTab === tab) && isDark && { color: '#F2F2F2' },
                            ]}>
                                {tab}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContainer}
            >
                {filteredPlans.map((plan) => (
                    <Card
                        key={plan.id}
                        data={plan}
                        onPress={() => handlePlanSelect(plan.id)}
                        selected={selectedPlan === plan.id}
                        isDark={isDark}
                    />
                ))}
            </ScrollView>
            <View style={{
                backgroundColor: isDark ? '#181826' : '#fff',
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                paddingHorizontal: 64,
                paddingVertical: 32,
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
            }}>
                <TouchableOpacity
                    onPress={() => navigation.navigate('confirmPlan', { 'data': filteredPlans?.find(e => e?.id === selectedPlan) })}
                    style={{
                        height: 50,
                        width: width / 2,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: isDark ? '#FF9446' : '#FF7F23',
                        borderRadius: 28,
                        opacity: selectedPlan ? 1 : 0.5,
                    }}
                    disabled={!selectedPlan}
                >
                    <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 15, color: '#FFFFFF' }}>Select This Plan</Text>
                </TouchableOpacity>
                <View style={{ width: width / 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontFamily: 'Lexend-Light', fontSize: 12, color: isDark ? '#F2F2F2' : '#595963', lineHeight: 18 }}>Checkout </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('termsAndCondition')}>
                        <Text style={{ fontFamily: 'Lexend-Light', fontSize: 12, color: isDark ? '#F2F2F2' : '#595963', lineHeight: 18, textDecorationLine: 'underline' }}>Terms of Use</Text>
                    </TouchableOpacity>
                </View>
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
        paddingBottom: 12,
    },
    tabBar: {
        width: width - 32,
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
        height: 35,
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        marginLeft: 3,
    },
    tabButton: {
        height: 35,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
    },
    tabText: {
        fontFamily: 'Lexend-Regular',
        fontSize: 12,
        marginTop: 0,
        color: '#252538',
    },
    activeTabText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 12,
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
        fontSize: 14,
        color: '#000000',
    },
    offerBadge: {
        backgroundColor: '#FF8C00',
        borderRadius: 120,
        height: 24,
        paddingHorizontal: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    offerText: {
        fontFamily: 'Lexend-Light',
        fontSize: 12,
        color: '#FFFFFF',
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        marginTop: 4,
    },
    priceText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 24,
        color: '#000000',
    },
    pricePeriod: {
        fontFamily: 'Lexend-Light',
        fontSize: 16,
        color: '#000000',
        marginLeft: 4,
    },
    cardDesc: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        color: '#292929',
        marginTop: 4,
    },
    featuresContainer: {
        overflow: 'hidden',
        marginTop: 8,
    },
    featureItem: {
        marginTop: 8,
        flexDirection: 'row',
        gap: 8,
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
