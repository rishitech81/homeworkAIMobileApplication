import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { useEffect, useState } from 'react';
import { BackButton } from '../../components/button/BackButton';
import ImagePicker from 'react-native-image-crop-picker';

export const ScannedTask = ({ navigation, route }) => {
    const { image, text } = route.params;
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const [scaledSize, setScaledSize] = useState({ width: 0, height: 0 });
    const [croppedImageUri, setCroppedImageUri] = useState(image?.uri);

    useEffect(() => {
        if (croppedImageUri) {
            Image.getSize(
                croppedImageUri,
                (width, height) => {
                    setImageSize({ width, height });
                },
                (error) => {
                    console.error('Failed to get image size:', error);
                }
            );
        }else{
            Image.getSize(
                image,
                (width, height) => {
                    setImageSize({ width, height });
                },
                (error) => {
                    console.error('Failed to get image size:', error);
                }
            );
        }
    }, [croppedImageUri,image]);
    const handleCrop = () => {
        ImagePicker.openCropper({
            path: croppedImageUri,
            includeExif: true,
            cropping: true,
            freeStyleCropEnabled: true,
            cropperCircleOverlay: false,
            cropperFixedAspectRatio: false,
            mediaType: 'photo',
        })
            .then((croppedImage) => {
                setCroppedImageUri(croppedImage.path);
                Image.getSize(
                croppedImage.path,
                (width, height) => {
                    console.log(`width: ${width}`);
                    console.log(`height: ${height}`);
                },
                (error) => {
                    console.error('Failed to get image size:', error);
                }
            );
            })
            .catch((error) => {
                console.log('Crop cancelled or failed', error);
            });
    };

    const handleContinue = () => {
        navigation.navigate('chats', {
            initialMessage: text,
            initialImage: croppedImageUri,
            contentType: 'image',
        });
    };

    return (
        <MainWrapper style={styles.mainPaddingRemove}>
            <View style={styles.positionAbsoluteTop}>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <BackButton />
                    <Text style={styles.headerText}>Scan The Task</Text>
                </View>
                <TouchableOpacity style={styles.coinButton}>
                    <Image
                        style={{ height: 15, width: 15 }}
                        source={require('../../assets/icons/coin.png')}
                    />
                    <Text style={styles.langText}>100</Text>
                </TouchableOpacity>
            </View>

            <View
                style={styles.container}
                onLayout={(event) => {
                    const { width, height } = event.nativeEvent.layout;
                    setContainerSize({ width: width - 32, height: height - 32 }); // subtract padding
                }}
            >
                <View style={styles.innerPadding}>
                        <Image
                            style={{
                                width: '100%',
                                height: scaledSize?.height?scaledSize?.height:undefined,
                                aspectRatio: 1,
                                borderRadius: 12,
                            }}
                            source={{ uri: croppedImageUri }}
                            // resizeMode='contain'
                        />
                </View>
            </View>

            <View style={styles.bottomContainer}>
                <TouchableOpacity onPress={handleCrop} style={styles.secondaryBtn}>
                    <Text style={styles.secondaryBtnText}>Crop Image</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleContinue} style={styles.primaryBtn}>
                    <Text style={styles.primaryBtnText}>Continue</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => {
                        navigation.navigate('scanTask');
                    }}
                    style={styles.secondaryBtn}
                >
                    <Text style={styles.secondaryBtnText}>Re-take It</Text>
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
        paddingHorizontal: 16,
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    innerPadding: {
        padding: 16,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomContainer: {
        height: 200,
        paddingVertical: 24,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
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
