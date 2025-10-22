/* eslint-disable react-native/no-inline-styles */
import { useSelector } from 'react-redux';
import {
    StyleSheet,
    TouchableOpacity,
    View,
    Image,
    Text,
    ScrollView,
    BackHandler,
} from 'react-native';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';

export const PaymentSuccess = ({ route }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const navigation = useNavigation();
    const handleNavigationReset = () => {
        // navigation.reset({
        //     index: 0,
        //     routes: [{ name: 'root' }],
        // });
        navigation.pop(3)
    };

    // Handle back button press
    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                handleNavigationReset();
                return true; // Prevent default back behavior
            }
        );

        // Clean up the event listener
        return () => backHandler.remove();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigation]);
    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.rightContainer}>
                {/* <TouchableOpacity onPress={() => navigation.reset({
                    index: 0,
                    routes: [{ name: 'root' }],
                })}>
                    <Image source={isDark ? require('../../../assets/icons/close_dark.png') : require('../../../assets/icons/close.png')} style={{ height: 41, width: 41, resizeMode: 'cover' }} />
                </TouchableOpacity> */}
                <TouchableOpacity onPress={() => navigation.pop(3)}>
                    <Image source={isDark ? require('../../../assets/icons/close_dark.png') : require('../../../assets/icons/close.png')} style={{ height: 41, width: 41, resizeMode: 'cover' }} />
                </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flex: 1, paddingTop: 48 }}>
                <View style={{ width: 'fit-content', marginHorizontal: 'auto', position: 'relative' }}>
                    <Image style={{ height: 150, width: 150, resizeMode: 'cover' }} source={
                        isDark ? require('../../../assets/icons/payment_dark.png') : require('../../../assets/icons/payment.png')
                    } />
                    <View style={{ position: 'absolute', top: -24, right: -24 }}>
                        <Image style={{ height: 48, width: 48, resizeMode: 'cover' }} source={
                            isDark ? require('../../../assets/gif/payment_success_dark.gif') : require('../../../assets/gif/payment_success.gif')
                        } />
                    </View>
                </View>
                <View style={{ paddingVertical: 48 }}>
                    <Text style={{ fontFamily: 'Lexend-SemiBold', fontSize: 24, color: isDark ? '#FFFFFF' : '#252538', textAlign: 'center' }}>Payment Successful</Text>
                    <View style={{ width: '65%', marginHorizontal: 'auto' }}>
                        <Text style={{ fontFamily: 'Lexend-Regular', lineHeight: 18, fontSize: 14, color: isDark ? '#F2F2F2' : '#292929', marginTop: 16, textAlign: 'center' }}>Your <Text style={{ fontFamily: 'Lexend-Medium' }}>PRO Plan</Text> starts today. Enjoy all the new features unlocked</Text>
                    </View>
                </View>
                <View style={{ backgroundColor: isDark ? '#2F2F3F' : 'rgba(255, 246, 231, 0.5)', borderRadius: 18, paddingTop: 21, paddingBottom: 21, paddingHorizontal: 27 }}>
                    <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 16, color: isDark ? '#FFFFFF' : '#312F34' }}>State</Text>
                    <View style={{ marginTop: 7, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                        <Image
                            style={{
                                height: 14,
                                width: 14,
                                resizeMode: 'cover',
                            }}
                            source={isDark ? require('../../../assets/icons/subscription_feature_dark.png') : require('../../../assets/icons/subscription_feature.png')}
                        />
                        <Text style={{ fontFamily: 'Lexend-Light', fontSize: 13, color: isDark ? '#F2F2F2' : '#312F34' }}>Successful</Text>
                    </View>
                    <View style={{ marginTop: 22 }}>
                        <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 16, color: isDark ? '#FFFFFF' : '#312F34' }}>Payment Date</Text>
                        <Text style={{ marginTop: 7, fontFamily: 'Lexend-Light', fontSize: 13, color: isDark ? '#F2F2F2' : '#312F34' }}>Feb 17, 2025 at 5:30 P.M</Text>
                    </View>
                    <View style={{ marginTop: 22 }}>
                        <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 16, color: isDark ? '#FFFFFF' : '#312F34' }}>Plan start and end date</Text>
                        <Text style={{ marginTop: 7, fontFamily: 'Lexend-Light', fontSize: 13, color: isDark ? '#F2F2F2' : '#312F34' }}>Feb 17, 2025 to Feb 17, 2026</Text>
                    </View>
                </View>
            </ScrollView>
            <View style={{ backgroundColor: isDark ? '#181826' : '#fff', position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 64, paddingVertical: 32, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                <TouchableOpacity disabled={true} style={[styles?.buttonDisabled, isDark && styles.buttonDisabledDark]}>
                    <Image source={require('../../../assets/icons/download.png')} style={{ width: 14, height: 13.99, resizeMode: 'cover' }} />
                    <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 15, color: '#ccc' }}>Download Invoice</Text>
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
    rightContainer: {
        flexDirection: 'row',
        gap: 16,
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    buttonBox: {
        height: 50,
        width: '90%',
        flexDirection: 'row',
        gap: 9,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FF7F23',
        borderRadius: 28,
    },
    buttonDisabled: {
        backgroundColor: '#f2f2f2',
        height: 50,
        width: '90%',
        flexDirection: 'row',
        gap: 9,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 28,
    },
    buttonDisabledDark: {
        backgroundColor: '#666',
    },
    buttonDark: {
        backgroundColor: '#FF9446',
    },
});
