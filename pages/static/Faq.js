import { Text, View } from 'react-native';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { useSelector } from 'react-redux';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';
import { BackButton } from '../../components/button/BackButton';

export const Faq = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';

    return (
        <MainWrapper isDark={isDark} style={styles?.main}>
            <View style={styles?.headerContainer}>
                <BackButton />
                <Text style={styles.headerText}>FAQ</Text>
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
        gap:12,
        padding: 16,
    },
    headerText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        color: '#252538',
    },
});
