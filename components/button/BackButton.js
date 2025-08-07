import { useNavigation } from '@react-navigation/native';
import { Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { responsiveStyleWrapper } from '../responsive/responsiveStyleWrapper';

export const BackButton = ({ onPress }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const navigation = useNavigation();

    const onBack = () => {
        navigation.goBack();
    };

    return (
        <TouchableOpacity onPress={() => {
            if (onPress && typeof onPress === 'function') {
                onPress();
            } else {
                onBack();
            }
        }} style={[styles.backButton, isDark ? styles.backButtonDark : styles.backButtonLight]}>
            <Image
                source={
                    isDark
                        ? require('../../assets/icons/back_arrow_dark.png')
                        : require('../../assets/icons/back_arrow.png')
                }
            />
        </TouchableOpacity>
    );
};

const styles = responsiveStyleWrapper({
    backButton: {
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 12,
        width: 41,
        height: 41,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backButtonLight: {
        backgroundColor: '#fff',
    },
    backButtonDark: {
        backgroundColor: 'rgba(47, 47, 63, 1)',
    },
});
