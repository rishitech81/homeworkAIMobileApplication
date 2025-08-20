import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const MainWrapper = ({ children, isDark = false, style }) => {
    return (
        <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
            <View style={[styles.main, isDark ? styles.mainDark : styles.mainLight, { ...style }]}>{children}</View>
            <StatusBar backgroundColor={isDark ? '#181826' : '#fff'} barStyle={isDark ? 'light-content' : 'dark-content'} />
        </SafeAreaView>
    );
};
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    main: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        flex: 1,
        justifyContent: 'space-between',
    },
    mainDark: {
        backgroundColor: '#181826',
    },
    mainLight: {
        backgroundColor: '#fff',
    },
});
