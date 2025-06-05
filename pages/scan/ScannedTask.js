import { Image, StyleSheet, Text, TouchableOpacity, View, Dimensions } from 'react-native';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { useEffect, useState } from 'react';
import { BackButton } from '../../components/button/BackButton';

export const ScannedTask = ({ navigation, route }) => {
    const { image, text } = route.params;
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    console.log(route?.params)
    useEffect(() => {
        if (image?.uri) {
            Image.getSize(image.uri,
                (width, height) => {
                    setImageSize({ width, height });
                },
                (error) => {
                    console.error('Failed to get image size:', error);
                }
            );
        }
    }, [image?.uri]);
    return (
        <MainWrapper style={styles.mainPaddingRemove}>
            <View style={styles.positionAbsoluteTop}>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <BackButton />
                    <Text style={styles.headerText}>Scan The Task</Text>
                </View>
                <TouchableOpacity style={styles.coinButton}>
                    <Image style={{ height: 15, width: 15 }} source={require('../../assets/icons/coin.png')} />
                    <Text style={styles.langText}>100</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.container}>
                <Image
                    style={[styles.containerImage, {
                        maxHeight: '100%',
                        height: imageSize.height,
                        width: '100%',
                    }]}
                    source={{ uri: image?.uri }}
                />
            </View>
            <View style={styles?.bottomContainer}>
                <TouchableOpacity
                    onPress={() => {
                        navigation?.navigate('chats', { 'initialMessage': text, 'initialImage': image?.uri,'contentType':'image' });
                    }}
                    style={styles?.primaryBtn}>
                    <Text style={styles?.primaryBtnText}>Continue</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { navigation?.navigate('scanTask'); }} style={styles?.secondaryBtn}>
                    <Text style={styles?.secondaryBtnText}>Re-take It</Text>
                </TouchableOpacity>
            </View>
        </MainWrapper>
    );
};

const styles = StyleSheet.create({
    mainPaddingRemove: {
        flex: 1,
        backgroundColor: 'white',
    },
    positionAbsoluteTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
    },
    headerText: {
        fontFamily: 'Lexend-SemiBold',
        fontSize: 24,
        fontWeight: '600',
        color: 'rgba(37, 37, 56, 1)',
    },
    coinButton: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        height: 34,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        borderRadius: 17,
    },
    langText: {
        color: 'rgba(37, 37, 56, 1)',
        fontSize: 12,
        fontFamily: 'Lexend',
        marginLeft: 6,
    },
    container: {
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 8,
        flex: 1,
        marginTop: 24,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    containerImage: {
        borderRadius: 12,
    },
    bottomContainer: {
        height: 200,
        paddingVertical: 24,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
    },
    primaryBtn: {
        backgroundColor: '#FF7F23',
        width: '80%',
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 27.5,
    },
    primaryBtnText: {
        color: '#FFFFFF',
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        lineHeight: 29.43,
    },
    secondaryBtn: {
        backgroundColor: '#FFF6E7',
        width: '80%',
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 27.5,
    },
    secondaryBtnText: {
        color: '#FF7F23',
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        lineHeight: 29.43,
    },
});
