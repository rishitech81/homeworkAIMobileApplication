import { Text, View } from 'react-native';
import { useSelector } from 'react-redux';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';

export const Tutors = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';

    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.headerContainer}>
                <View style={styles.headerTitleContainer}>
                    <Text style={[styles.headerTitle, isDark && styles.headerTitleDark]}>Tutors</Text>
                </View>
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
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    headerTitleContainer: {
        width: '100%',
        alignItems: 'start',
        justifyContent: 'flex-start',
    },
    headerTitle: {
        fontSize: 20,
        fontFamily:'Lexend-Medium',
        color: '#252538',
    },
    headerTitleDark: {
        color: '#FFFFFF',
    },
});
