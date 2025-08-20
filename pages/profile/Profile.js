import { Dimensions, Image, Text, TouchableOpacity, View, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Fragment, useEffect, useState } from 'react';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { useDispatch, useSelector } from 'react-redux';
import { authSelector } from '../../redux/selector/authSelector';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { authActions } from '../../redux/slice/auth/authSlice';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { getAccountActions } from '../../redux/slice/account/getAccountSlice';
import { accountCompletionActions } from '../../redux/slice/account/accountCompletionSlice';
import { accountActions } from '../../redux/slice/account/accountSlice';
import { subscriptionActions } from '../../redux/slice/subscription/subscriptionSlice';
import { getAccountSelector } from '../../redux/selector/account/getAccountSelector';
import { subscriptionSelector } from '../../redux/selector/subscription/subscriptionSelector';
import { accountCompletionSelector } from '../../redux/selector/account/accountCompletionSelector';
import ImagePicker from 'react-native-image-crop-picker';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';
import { accountSelector } from '../../redux/selector/account/accountSelector';
import Toast from 'react-native-toast-message';
const { width } = Dimensions.get('window');

export const Profile = ({ navigation, setIsLoggedIn }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const authData = useSelector(authSelector);
    const updatedAuthData = useSelector(getAccountSelector);
    const accountData = useSelector(accountSelector);
    const completionData = useSelector(accountCompletionSelector);
    const [tempImg, setTempImg] = useState();
    const [, setValue] = useState('');
    const dispatch = useDispatch();
    const subscriptionData = useSelector(subscriptionSelector);
    const [subscriptionTokenAndMB, setSubscriptionTokenAndMB] = useState({ 'token': { 'total': 0, 'available': 0 }, 'storage': { 'total': 0, 'available': 0 } });
    const [imageLoader, setImageLoader] = useState(false);
    useEffect(() => {
        console.log(subscriptionData);
        if (subscriptionData?.data?.data) {
            let obj = { 'token': { 'total': subscriptionData?.data?.data?.Subscription?.tokensBalance, 'available': subscriptionData?.data?.data?.tokensBalance }, 'storage': { 'total': subscriptionData?.data?.data?.Subscription?.storage, 'available': subscriptionData?.data?.data?.storage } };
            console.log(obj);
            setSubscriptionTokenAndMB(obj);
        }
    }, [subscriptionData]);
    const handleLogout = async () => {
        try {
            GoogleSignin?.signOut();
            dispatch(authActions.reset());
            await AsyncStorage.removeItem('refreshToken');
            setIsLoggedIn(false);
            navigation?.navigate('intro');
        } catch (error) {
            console.log('Logout failed:');
        }
    };
    useEffect(() => {
        setValue('');
        dispatch(getAccountActions.getDetails());
        dispatch(accountCompletionActions.getDetails());
    }, [dispatch]);
    useEffect(() => {
        dispatch(subscriptionActions.activePlan());
        return () => dispatch(subscriptionActions.reset());
    }, [dispatch]);
    useEffect(() => {
        if (accountData?.data?.message) {
            dispatch(getAccountActions.getDetails());
            Toast.show({
                position: 'bottom',
                type: accountData?.data?.status ? 'success' : 'error',
                text1: accountData?.data?.message,
                visibilityTime: 2000,
                onHide: () => dispatch(accountActions.reset()),
            });
        }
    }, [accountData, dispatch]);
    useEffect(() => {
        if (updatedAuthData?.data?.data?.profilePic) {
            setTempImg(updatedAuthData?.data?.data?.profilePic?.replace('admin', 'api'));
            setImageLoader(false);
        }
    }, [updatedAuthData]);
    useEffect(() => {
        console.log(completionData);
    }, [completionData]);
    const handleImagePick = async () => {
        const result = await ImagePicker.openPicker({
            multiple: false,
            mediaType: 'photo',
            compressImageQuality: 0.5,
        });
        setTempImg(result?.path);
        let obj = {
            'uri': result?.path,
            'type': result?.mime,
            'name': result?.filename,
        };
        let fd = new FormData();
        fd.append('profilePic', obj);
        dispatch(accountActions.updateProfilePic(fd));
        setImageLoader(true);
    };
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
        const sizeInGB = sizeInMB / 1024;
        return sizeInGB.toFixed(2).replace(/\.0$/, '') + ' gb';
    }
    return (
        <MainWrapper isDark={isDark} style={styles?.main}>
            <View style={styles?.flexFullAndBetween}>
                <View style={styles?.headerContainer}>
                    <View style={[styles?.bannerContainer, isDark && styles?.bannerContainerDark]}>
                        <Image
                            source={require('../../assets/banners/profile-banner-mask.png')}
                            style={styles?.bannerImage}
                        />
                        <View style={styles?.bannerContent}>
                            <View style={styles?.avatarContainer} key={tempImg}>
                                {imageLoader ?
                                    <View style={[styles?.tempImageActive, { justifyContent: 'center', alignItems: 'center' }]}>
                                        <ActivityIndicator />
                                    </View>
                                    :
                                    tempImg ? (
                                        <View style={styles?.tempImageActive}>
                                            <Image source={{ uri: tempImg }} style={styles?.tempImageStyle} />
                                        </View>
                                    ) : (
                                        <Text style={[styles?.avatarText, isDark && styles?.avatarTextDark]}>
                                            {authData?.data?.data?.name?.at(0)?.toUpperCase()}
                                        </Text>
                                    )}

                                <Pressable style={styles?.editAvatarButton} onPress={handleImagePick}>
                                    <Image
                                        source={require('../../assets/icons/edit-profile.png')}
                                        style={styles?.editIcon}
                                    />
                                </Pressable>

                                <AnimatedCircularProgress
                                    size={styles?.tempImageStyle?.height + 2.75}
                                    width={3}
                                    fill={parseInt(completionData?.data?.message?.match(/\d+/)[0], 10) < 75 ? parseInt(completionData?.data?.message?.match(/\d+/)[0], 10) : 100}
                                    tintColor="#4793FF"
                                    backgroundColor="transparent"
                                    rotation={0}
                                    style={styles?.animatedCircle}
                                />
                            </View>
                            <View>
                                <Text style={styles?.userName} numberOfLines={1} ellipsizeMode="tail">{authData?.data?.data?.name}</Text>
                                <Text style={styles?.userPlan}>{authData?.data?.data?.useSubscription ? 'Pro Plan' : 'Free'}</Text>
                                {parseInt(completionData?.data?.message?.match(/\d+/)[0], 10) < 75 ? <TouchableOpacity onPress={() => navigation?.navigate('personalDetails')} style={styles?.profileCompletionContainer}>
                                    <Text style={styles?.profileCompletionText}>Complete Profile</Text>
                                    <Image
                                        source={require('../../assets/icons/complete-profile.png')}
                                        style={styles?.profileCompletionIcon}
                                    />
                                </TouchableOpacity> : null}
                            </View>
                        </View>
                    </View>
                </View>
                <View style={styles?.cardContainer}>
                    <View style={[styles?.cardItem, isDark && styles?.cardItemDark]}>
                        <Image
                            source={require('../../assets/icons/coin.png')}
                            style={[styles?.cardIcon]}
                        />
                        <View>
                            <Text style={[styles?.cardLabel, isDark && styles?.cardLabelDark]}>My tokens, Left</Text>
                            <Text style={[styles?.cardValue, isDark && styles?.cardValueDark]}>{formatNumber(subscriptionTokenAndMB.token.available)} / {formatNumber(subscriptionTokenAndMB.token.total)}</Text>
                        </View>
                    </View>
                    <View style={[styles?.cardItem, isDark && styles?.cardItemDark]}>
                        <Image
                            source={require('../../assets/icons/storage.png')}
                            style={[styles?.cardIcon]}
                        />
                        <View>
                            <Text style={[styles?.cardLabel, isDark && styles?.cardLabelDark]}>My storage, Left</Text>
                            <Text numberOfLines={1} ellipsizeMode="tail" style={[styles?.cardValue, isDark && styles?.cardValueDark]}>{formatStorageSize(subscriptionTokenAndMB.storage.available)} / {formatStorageSize(subscriptionTokenAndMB.storage.total)}</Text>
                        </View>
                    </View>
                </View>
                <ScrollView style={styles?.linksScrollContainer} showsVerticalScrollIndicator={false}>
                    <View style={styles?.topLinksContainer}>
                        {topLinks?.map((link, index) => (
                            <Fragment key={index}>
                                <TouchableOpacity
                                    onPress={() => navigation?.navigate(link?.link)}
                                    key={index}
                                    style={[
                                        styles?.linkItem,
                                        isDark && styles?.linkItemDark,
                                    ]}
                                >
                                    <View style={styles?.linkContent}>
                                        <View style={styles?.linkIconWrapper}>
                                            <View style={[styles?.linkIconContainer, isDark && styles?.linkIconContainerDark]}>
                                                <Image
                                                    source={link?.icon}
                                                    style={[
                                                        styles?.linkIcon,
                                                        link?.size,
                                                    ]}
                                                />
                                            </View>
                                        </View>
                                        <Text style={[styles?.linkText, isDark && styles?.linkTextDark]}>{link?.text ?? ''}</Text>
                                    </View>
                                    <Image
                                        source={require('../../assets/icons/colored_chevron_right.png')}
                                        style={styles?.chevronIcon}
                                    />
                                </TouchableOpacity>
                                {index !== topLinks?.length - 1 && <View style={[styles?.linkItemBorder, isDark && styles?.linkItemBorderDark]} />}
                            </Fragment>
                        ))}
                    </View>
                    <View style={styles?.otherLinksContainer}>
                        <View style={[styles?.otherLinksHeader, isDark && styles?.otherLinksHeaderDark]}>
                            <Text style={[styles?.otherLinksHeaderText, isDark && styles?.otherLinksHeaderTextDark]}>Other Links</Text>
                        </View>
                        {otherLinks?.map((link, index) => (
                            <Fragment key={index}>
                                <TouchableOpacity
                                    key={index}
                                    style={[
                                        styles?.linkItem,
                                        isDark && styles?.linkItemDark,
                                    ]}
                                    onPress={
                                        () => {
                                            link?.text === 'Logout' ? handleLogout() : link?.link ? navigation.navigate(link?.link) : null;
                                        }
                                    }
                                >
                                    <View style={styles?.linkContent}>
                                        <View style={styles?.linkIconWrapper}>
                                            <View style={[styles?.linkIconContainer, isDark && styles?.linkIconContainerDark]}>
                                                <Image
                                                    source={link?.icon}
                                                    style={[styles?.linkIcon, link?.size]}
                                                />
                                            </View>
                                        </View>
                                        {
                                            link?.text === 'Logout' ?
                                                <Text style={[styles?.linkText, isDark && styles?.linkTextDark, styles?.onlyLogOutText]}>{link?.text ?? ''}</Text> :
                                                <Text style={[styles?.linkText, isDark && styles?.linkTextDark]}>{link?.text ?? ''}</Text>
                                        }
                                    </View>
                                    {link?.isChild && (
                                        <Image
                                            source={require('../../assets/icons/colored_chevron_right.png')}
                                            style={[styles?.chevronIcon]}
                                        />
                                    )}
                                </TouchableOpacity>
                                {index !== otherLinks?.length - 1 && <View style={[styles?.linkItemBorder, isDark && styles?.linkItemBorderDark]} />}
                            </Fragment>
                        ))}
                    </View>
                </ScrollView>
            </View>
        </MainWrapper>
    );
};

const topLinks = [
    {
        text: 'Personal Details',
        icon: require('../../assets/icons/personal_details.png'),
        size: {
            height: 16,
            width: 16,
        },
        link: 'personalDetails',
    },
    {
        text: 'My Plan',
        icon: require('../../assets/icons/my_plan.png'),
        size: {
            height: 18,
            width: 17.46,
        },
        link: 'myPlan',
    },
];

const otherLinks = [
    {
        text: 'Help & Support',
        isChild: true,
        icon: require('../../assets/icons/help.png'),
        size: {
            height: 18,
            width: 18,
        },
        link: 'helpAndSupport',
    },
    {
        text: 'FAQ',
        isChild: true,
        icon: require('../../assets/icons/faq.png'),
        size: {
            height: 18,
            width: 18,
        },
        link: 'faq',
    },
    {
        text: 'Terms of Use',
        isChild: true,
        icon: require('../../assets/icons/terms.png'),
        size: {
            height: 17.61,
            width: 17.61,
        },
        link: 'termsAndCondition',
    },
    {
        text: 'Privacy Policy',
        isChild: true,
        icon: require('../../assets/icons/privacy.png'),
        size: {
            height: 18,
            width: 18,
        },
        link: 'privacyPolicy',
    },
    {
        text: 'Rate Us',
        isChild: false,
        icon: require('../../assets/icons/rate_us.png'),
        size: {
            height: 18,
            width: 18,
        },
    },
    {
        text: 'Logout',
        isChild: false,
        icon: require('../../assets/icons/logout.png'),
        size: {
            height: 16,
            width: 16,
        },
    },
];

const DATA = [
    {
        img: require('../../assets/icons/library.png'),
        text: 'Library',
        screen: undefined,
    },
    {
        img: require('../../assets/icons/tools.png'),
        text: 'Tools',
        screen: 'tools',
    },
    {
        img: require('../../assets/icons/scan_icon_inactive.png'),
        text: 'Scan & Solve',
        screen: 'root',
    },
    {
        img: require('../../assets/icons/tutor.png'),
        text: 'Tutors',
        screen: undefined,
    },
    {
        img: require('../../assets/icons/profile.png'),
        text: 'Profile',
        screen: 'profile',
    },
];

const styles = responsiveStyleWrapper({
    onlyLogOutText: { color: '#FF7F23' },
    animatedCircle: { position: 'absolute', top: -1.5 },
    tempImageActive: {
        overflow: 'hidden', height: 56.58,
        width: 56.58, borderRadius: '100%',
    },
    main: {
        justifyContent: 'flex-start',
        paddingHorizontal: 0,
        paddingVertical: 0,
    },
    flexFullAndBetween: {
        flex: 1,
        justifyContent: 'space-between',
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    bannerContainer: {
        backgroundColor: '#FF7F23',
        width: '100%',
        height: 100,
        borderRadius: 16,
        position: 'relative',
    },
    bannerContainerDark: {
        backgroundColor: '#FF7F23',
    },
    bannerImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
        borderRadius: 16,
    },
    bannerContent: {
        flexDirection: 'row',
        position: 'absolute',
        alignItems: 'center',
        gap: 16,
        height: '100%',
        width: '100%',
        borderRadius: 16,
        paddingLeft: 22,
    },
    avatarContainer: {
        height: 56.58,
        width: 56.58,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        backgroundColor: '#FFF6E7',
        borderRadius: '100%',
    },
    tempImageStyle: {
        height: 56.58,
        width: 56.58,
        borderRadius: 120,
        resizeMode: 'cover',
    },
    avatarText: {
        color: '#292734',
        fontFamily: 'Inter_24pt-ExtraBold',
        fontSize: 32,
        position: 'absolute',
        zIndex: 1,
    },
    avatarTextDark: {
        color: '#292734',
    },
    editAvatarButton: {
        position: 'absolute',
        bottom: 3,
        right: -6,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
    },
    editIcon: {
        height: 22,
        width: 22,
        resizeMode: 'contain',
    },
    userName: {
        fontSize: 20,
        fontFamily: 'Inter_24pt-ExtraBold',
        color: '#FFF',
    },
    userPlan: {
        fontSize: 14,
        color: '#FFF',
        fontFamily: 'Lexend-Medium',
        lineHeight: 17.66,
    },
    profileCompletionContainer: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'flex-end',
        marginTop: 8,
    },
    profileCompletionText: {
        fontSize: 14,
        fontWeight: 400,
        color: '#FFF',
        lineHeight: 16,
        fontFamily: 'Lexend-Regular',
    },
    profileCompletionIcon: {
        width: 15,
        height: 15,
        resizeMode: 'contain',
        borderRadius: 16,
    },
    cardContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        paddingTop: 0,
    },
    cardItem: {
        width: '48%',
        flexDirection: 'row',
        gap: 14,
        alignItems: 'center',
        borderRadius: 17.48,
        padding: 14,
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
    },
    cardItemDark: {
        backgroundColor: '#2F2F3F',
        borderColor: 'rgba(165, 165, 165, 0.1)',
    },
    cardIcon: {
        resizeMode: 'contain',
        width: 24,
        height: 24,
    },
    cardLabel: {
        color: '#252538',
        fontFamily: 'Lexend-Light',
        fontSize: 12,
        lineHeight: 18,
    },
    cardLabelDark: {
        color: '#F2F2F2',
    },
    cardValue: {
        color: '#1C1D52',
        fontFamily: 'Arimo-Bold',
        fontSize: 14,
    },
    cardValueDark: {
        color: '#FFFFFF',
    },
    linksScrollContainer: {
        flex: 1,
    },
    topLinksContainer: {
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 6,
    },
    otherLinksContainer: {
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 120,
    },
    linkItem: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 10,
        paddingLeft: 0,
        borderRadius: 16,
    },
    linkItemDark: {
        backgroundColor: 'transparent',
    },
    linkItemBorder: {
        height: 1,
        width: '100%',
        backgroundColor: '#F2F2F2',
    },
    linkItemBorderDark: {
        backgroundColor: '#2F2F3F',
    },
    linkContent: {
        width: '80%',
        flexDirection: 'row',
        alignItems: 'center',
    },
    linkIconWrapper: {
        width: 62,
    },
    linkIconContainer: {
        height: 40,
        width: 40,
        borderRadius: 100,
        backgroundColor: '#FFF6E7',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FFF6E7',
    },
    linkIconContainerDark: {
        backgroundColor: '#2F2F3F',
        borderColor: 'rgba(165, 165, 165, 0.25)',
    },
    linkIcon: {
        resizeMode: 'contain',
    },
    linkText: {
        fontSize: 14,
        fontFamily: 'Arimo-Bold',
        color: '#1C1D52',
    },
    linkTextDark: {
        color: '#F2F2F2',
    },
    chevronIcon: {
        width: 15,
        height: 15,
        resizeMode: 'contain',
    },
    otherLinksHeader: {
        width: '100%',
        backgroundColor: '#FFF6E7',
        paddingHorizontal: 22,
        height: 38,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 18,
        marginBottom: 6,
    },
    otherLinksHeaderDark: {
        backgroundColor: '#353541',
    },
    otherLinksHeaderText: {
        fontSize: 16,
        fontFamily: 'Arimo-Bold',
        lineHeight: 18,
        color: '#292734',
    },
    otherLinksHeaderTextDark: {
        color: '#FFFFFF',
    },
    bottomBarContainer: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 12,
        backgroundColor: 'white',
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    bottomBarContainerDark: {
        backgroundColor: '#2F2F3F',
    },
    bottomBarItem: {
        width: width / DATA?.length,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    bottomBarIconContainer: {
        width: 25,
        height: 25,
    },
    bottomBarIcon: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
    },
    bottomBarText: {
        fontFamily: 'Lexend',
        fontSize: 12,
        color: '#595963',
    },
    bottomBarTextActive: {
        color: '#252538',
    },
    bottomBarTextActiveDark: {
        color: '#fff',
    },
});
