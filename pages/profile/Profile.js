import { Dimensions, Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, useColorScheme, View, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useEffect, useState } from 'react';
import IonIcon from 'react-native-vector-icons/FontAwesome';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import axiosClient from '../../api/axiosClient';
import { useSelector } from 'react-redux';
import { authSelector } from '../../redux/selector/authSelector';
const { width } = Dimensions.get('window');

export const Profile = ({ navigation, setIsLoggedIn }) => {
    const [isSelected, setIsSelected] = useState(4);
    const theme = useColorScheme();
    const isDark = theme === 'dark' ? true : false;
    const [isFocus, setIsFocus] = useState(false);
    const authData = useSelector(authSelector);
    const [value, setValue] = useState('');
    const [profileCompletion, setProfileCompletion] = useState(65);
    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem('refreshToken');
            setIsLoggedIn(false);
            GoogleSignin?.signOut();
            navigation?.navigate('intro');
        } catch (error) {
            console.log('Logout failed:');
        }
    };
    useEffect(() => {
        if (authData?.data?.data?.accessToken) {
            axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
        }
    }, [authData]);
    useEffect(() => {
        setValue('');
    }, []);
    const handleNavigation = (screen) => {
        navigation?.navigate(screen)
    }

    return (
        <MainWrapper isDark={isDark} style={styles?.main}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles?.flexFullAndBetween}
            >
                <View style={styles?.headerContainer}>
                    <View style={[styles?.bannerContainer, isDark && styles?.bannerContainerDark]}>
                        <Image
                            source={require('../../assets/banners/profile-banner-mask.png')}
                            style={styles?.bannerImage}
                        />
                        <View style={styles?.bannerContent}>
                            
                            <View style={styles?.avatarContainer}>
                          
                                <Text style={[styles?.avatarText, isDark && styles?.avatarTextDark]}>S</Text>
                                <TouchableOpacity style={styles?.editAvatarButton}>
                                    <Image
                                        source={require('../../assets/icons/edit-profile.png')}
                                        style={styles?.editIcon}
                                    />
                                </TouchableOpacity>
                            
                            </View>
                            <View>
                                <Text style={styles?.userName}>Shaili Diwan</Text>
                                <Text style={styles?.userPlan}>Pro Plan</Text>
                                <View style={styles?.profileCompletionContainer}>
                                    <Text style={styles?.profileCompletionText}>Complete Profile</Text>
                                    <Image
                                        source={require('../../assets/icons/complete-profile.png')}
                                        style={styles?.profileCompletionIcon}
                                    />
                                </View>
                            </View>
                        </View>
                    </View>
                </View>
            
                <View style={styles?.cardContainer}>
                    <View style={[styles?.cardItem, isDark && styles?.cardItemDark]}>
                        <Image
                            source={require('../../assets/icons/coin.png')}
                            style={styles?.cardIcon}
                        />
                        <View>
                            <Text style={[styles?.cardLabel, isDark && styles?.cardLabelDark]}>My tokens, Left</Text>
                            <Text style={[styles?.cardValue, isDark && styles?.cardValueDark]}>10k / 200k</Text>
                        </View>
                    </View>
                    <View style={[styles?.cardItem, isDark && styles?.cardItemDark]}>
                        <Image
                            source={require('../../assets/icons/storage.png')}
                            style={[styles?.cardIcon,{borderRadius:0}]}
                        />
                        <View>
                            <Text style={[styles?.cardLabel, isDark && styles?.cardLabelDark]}>My storage, Left</Text>
                            <Text style={[styles?.cardValue, isDark && styles?.cardValueDark]}>10 mb / 500 mb</Text>
                        </View>
                    </View>
                </View>
             
                <ScrollView style={styles?.linksScrollContainer} showsVerticalScrollIndicator={false}>
                    <View style={styles?.topLinksContainer}>
                        {topLinks?.map((link, index) => (
                            <TouchableOpacity 
                                key={index} 
                                style={[
                                    styles?.linkItem, 
                                    isDark && styles?.linkItemDark,
                                    index !== topLinks?.length - 1 && styles?.linkItemBorder,
                                    isDark && index !== topLinks?.length - 1 && styles?.linkItemBorderDark
                                ]}
                            >
                                <View style={styles?.linkContent}>
                                    <View style={styles?.linkIconContainer}>
                                        <Image
                                            source={link?.icon}
                                            style={styles?.linkIcon}
                                        />
                                    </View>
                                    <Text style={[styles?.linkText, isDark && styles?.linkTextDark]}>{link?.text ?? ""}</Text>
                                </View>
                                <Image
                                    source={require('../../assets/icons/colored_chevron_right.png')}
                                    style={styles?.chevronIcon}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                    <View style={styles?.otherLinksContainer}>
                        <View style={[styles?.otherLinksHeader, isDark && styles?.otherLinksHeaderDark]}>
                            <Text style={styles?.otherLinksHeaderText}>Other Links</Text>
                        </View>
                        {otherLinks?.map((link, index) => (
                            <TouchableOpacity 
                                key={index} 
                                style={[
                                    styles?.linkItem, 
                                    isDark && styles?.linkItemDark,
                                    index !== otherLinks?.length - 1 && styles?.linkItemBorder,
                                    isDark && index !== otherLinks?.length - 1 && styles?.linkItemBorderDark
                                ]}
                                onPress={link?.text === 'Logout' ? handleLogout : null}
                            >
                                <View style={styles?.linkContent}>
                                    <View style={styles?.linkIconContainer}>
                                        <Image
                                            source={link?.icon}
                                            style={styles?.linkIcon}
                                        />
                                    </View>
                                    <Text style={[styles?.linkText, isDark && styles?.linkTextDark]}>{link?.text ?? ""}</Text>
                                </View>
                                {link?.isChild && (
                                    <Image
                                        source={require('../../assets/icons/colored_chevron_right.png')}
                                        style={styles?.chevronIcon}
                                    />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
            <View style={[styles?.bottomBarContainer, isDark && styles?.bottomBarContainerDark]}>
                {DATA?.map((elem, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles?.bottomBarItem}
                        onPress={() => { handleNavigation(elem?.screen) }}
                    >
                        <View style={styles?.bottomBarIconContainer}>
                            <Image
                                source={elem?.img}
                                style={[
                                    styles?.bottomBarIcon,
                                    { transform: [{ scale: isSelected === index ? 1.2 : 1 }] }
                                ]}
                            />
                        </View>
                        <Text style={[
                            styles?.bottomBarText,
                            isSelected === index && styles?.bottomBarTextActive,
                            isDark && isSelected === index && styles?.bottomBarTextActiveDark
                        ]}>
                            {elem?.text}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </MainWrapper>
    );
};

const topLinks = [
    {
        text: 'Personal Details',
        icon: require('../../assets/icons/personal_details.png')
    },
    {
        text: 'My Plan',
        icon: require('../../assets/icons/personal_details.png')
    }
];

const otherLinks = [
    {
        text: 'Help & Support',
        isChild: true,
        icon: require('../../assets/icons/help.png')
    },
    {
        text: 'FAQ',
        isChild: true,
        icon: require('../../assets/icons/faq.png')
    },
    {
        text: 'Terms of Use',
        isChild: true,
        icon: require('../../assets/icons/terms.png')
    },
    {
        text: 'Privacy Policy',
        isChild: true,
        icon: require('../../assets/icons/privacy.png')
    },
    {
        text: 'Rate Us',
        isChild: false,
        icon: require('../../assets/icons/rate_us.png')
    },
    {
        text: 'Logout',
        isChild: false,
        icon: require('../../assets/icons/logout.png')
    }
];

const DATA = [
    {
        img: require('../../assets/icons/library.png'),
        text: 'Library',
        screen: undefined
    },
    {
        img: require('../../assets/icons/tools.png'),
        text: 'Tools',
        screen: 'tools'
    },
    {
        img: require('../../assets/icons/scan_icon_inactive.png'),
        text: 'Scan & Solve',
        screen: 'root'
    },
    {
        img: require('../../assets/icons/tutor.png'),
        text: 'Tutors',
        screen: undefined
    },
    {
        img: require('../../assets/icons/profile-active.png'),
        text: 'Profile',
        screen: 'profile'
    },
];

const styles = StyleSheet.create({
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
        backgroundColor: "#FF7F23",
        width: "100%",
        borderRadius: 16,
        aspectRatio: 3.5 / 1,
        position: "relative"
    },
    bannerContainerDark: {
        backgroundColor: "#FF7F23",
    },
    bannerImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
        borderRadius: 16,
    },
    bannerContent: {
        flexDirection: "row",
        position: "absolute",
        paddingLeft: 16,
        paddingVertical: 16,
        top: 0,
        left: 0,
        alignItems: "center",
        gap: 15,
        width: "76%",
        height: "100%",
        borderRadius: 16
    },
    avatarContainer: {
        height: "100%",
        aspectRatio: 2 / 2,
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        backgroundColor:"#FFF6E7",
        borderRadius:100
    },
    avatarText: {
        color: "#292734",
        fontWeight: "800",
        fontSize: 32,
        position: 'absolute',
        zIndex: 1
    },
    avatarTextDark: {
        color: "#292734"
    },
    editAvatarButton: {
        position: "absolute",
        borderRadius: 100,
        height: 28,
        width: 28,
        bottom: 6,
        right: -6,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FCC939",
        borderWidth: 2,
        borderColor: "#FFFFFF",
        zIndex: 2
    },
    editIcon: {
        width: 12,
        height: 12,
        resizeMode: 'cover',
        borderRadius: 16,
    },
    userName: {
        fontSize: 20,
        fontWeight: 800,
        color: "#FFF",
        fontFamily: "Inter"
    },
    userPlan: {
        fontSize: 14,
        fontWeight: 500,
        color: "#FFF",
        // fontFamily: "Lexend"
    },
    profileCompletionContainer: {
        flexDirection: "row",
        gap: 10,
        alignItems: "center",
        marginTop: 10
    },
    profileCompletionText: {
        fontSize: 14,
        fontWeight: 400,
        color: "#FFF",
        lineHeight: 16,
        fontFamily: "Lexend"
    },
    profileCompletionIcon: {
        width: 16,
        height: 16,
        resizeMode: 'cover',
        borderRadius: 16,
    },
    cardContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        paddingTop: 0
    },
    cardItem: {
        width: "48%",
        flexDirection: "row",
        gap: 14,
        alignItems: "center",
        borderRadius: 18,
        padding: 14,
        borderWidth: 1,
        borderColor: "rgba(165, 165, 165, 0.25)"
    },
    cardItemDark: {
        backgroundColor: "#2F2F3F",
        borderColor: "rgba(165, 165, 165, 0.1)"
    },
    cardIcon: {
        width: 30,
        height: 30,
        resizeMode: 'contain',
        borderRadius: 16,
    },
    cardLabel: {
        color: "#252538",
        fontFamily: "Lexend",
        fontWeight: 300,
        fontSize: 12,
        lineHeight: 18
    },
    cardLabelDark: {
        color: "#F2F2F2"
    },
    cardValue: {
        color: "#1C1D52",
        fontFamily: "Lexend",
        fontWeight: 700,
        fontSize: 14
    },
    cardValueDark: {
        color: "#FFFFFF"
    },
    linksScrollContainer: {
        flex: 1,
    },
    topLinksContainer: {
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 6
    },
    otherLinksContainer: {
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 20,
    },
    linkItem: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 6,
        paddingVertical: 10,
    },
    linkItemDark: {
       backgroundColor:"transparent"
    },
    linkItemBorder: {
        borderBottomWidth: 1,
        borderColor: "#F2F2F2"
    },
    linkItemBorderDark: {
        borderColor: "#595963"
    },
    linkContent: {
        width: '80%',
        flexDirection: "row",
        alignItems: "center",
        gap: 14
    },
    linkIconContainer: {
        height: 40,
        width: 40,
        borderRadius: 100,
        backgroundColor: "#FFF6E7",
        justifyContent: "center",
        alignItems: "center"
    },
    linkIcon: {
        width: 20,
        height: 20,
        resizeMode: 'contain',
    },
    linkText: {
        fontSize: 14,
        fontWeight: 700,
        color: "#1C1D52"
    },
    linkTextDark: {
        color: "#FFFFFF"
    },
    chevronIcon: {
        width: 20,
        height: 20,
        resizeMode: 'contain',
    },
    otherLinksHeader: {
        width: "100%",
        backgroundColor: "#FFF6E7",
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 100,
        marginBottom:6,
    },
    otherLinksHeaderDark: {
        backgroundColor: "#FFF6E7",
    },
    otherLinksHeaderText: {
        fontSize: 16,
        fontWeight: 700,
        lineHeight: 18,
        color: "#292734"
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
        height: 25
    },
    bottomBarIcon: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
    },
    bottomBarText: {
        fontFamily: 'Lexend',
        fontSize: 12,
        color: '#595963'
    },
    bottomBarTextActive: {
        color: '#252538'
    },
    bottomBarTextActiveDark: {
        color: '#fff'
    },
});