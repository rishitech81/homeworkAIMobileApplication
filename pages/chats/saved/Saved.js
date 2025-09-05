import { useSelector } from 'react-redux';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { Image, StyleSheet, Text } from 'react-native';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';
export const ChatSaved = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const navigation = useNavigation();
    useEffect(() => {
        const timer = setTimeout(() => {
            navigation.goBack();
            navigation.goBack();
        }, 2200);

        return () => clearTimeout(timer);
    }, [navigation]);
    return (
        <MainWrapper style={styles?.main} isDark={isDark}>
            <Image style={styles?.image} source={require('../../../assets/gif/saved.gif')} />
            <Text style={[styles?.title, isDark && styles?.titleDark]}>Successfully Saved</Text>
            <Text style={[styles?.paragraph, isDark && styles?.paragraphDark]}>You can check the content in library under chemistry roughbook</Text>
        </MainWrapper>
    );
};

const styles = StyleSheet.create({
    main: {
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },
    image: {
        height: 194,
        width: 194,
        resizeMode: 'cover',
    },
    title: {
        fontFamily: 'Lexend-SemiBold',
        fontSize: 24,
        textAlign: 'center',
        color: '#252538',
    },
    titleDark: {
        color: '#fff',
    },
    paragraph: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        textAlign: 'center',
        color: '#595963',
    },
    paragraphDark: {
        color: '#f2f2f2',
    },
});
