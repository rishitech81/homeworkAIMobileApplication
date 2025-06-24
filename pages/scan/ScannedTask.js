import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { useEffect, useState } from 'react';
import { BackButton } from '../../components/button/BackButton';
import ImagePicker from 'react-native-image-crop-picker';

export const ScannedTask = ({ navigation, route }) => {
    const { image, text, subject } = route.params;
    const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const [scaledSize, setScaledSize] = useState({ width: 0, height: 0 });
    const [croppedImageUri, setCroppedImageUri] = useState(image?.uri || image);

    // Get the image's original dimensions
    useEffect(() => {
        const uri = croppedImageUri || image;
        if (uri) {
            Image.getSize(
                uri,
                (width, height) => {
                    setImageSize({ width, height });
                },
                (error) => {
                    //console.error('Failed to get image size:', error);
                }
            );
        }
    }, [croppedImageUri, image]);

    // Calculate scaled size to fit both width and height of container
    useEffect(() => {
        if (
            imageSize.width &&
            imageSize.height &&
            containerSize.width &&
            containerSize.height
        ) {
            const imageAspectRatio = imageSize.height / imageSize.width;

            // Fit to container width
            let width = containerSize.width;
            let height = width * imageAspectRatio;

            // If height too large, fit to container height instead
            if (height > containerSize.height) {
                height = containerSize.height;
                width = height / imageAspectRatio;
            }

            setScaledSize({ width, height });
        }
    }, [imageSize, containerSize]);

    const handleCrop = () => {
        ImagePicker.openCropper({
            path: croppedImageUri,
            includeExif: true,
            cropping: true,
            freeStyleCropEnabled: true,
            cropperCircleOverlay: false,
            cropperFixedAspectRatio: false,
            mediaType: 'photo',
            // avoidEmptySpaceAroundImage:false,
        })
            .then((croppedImage) => {
                setCroppedImageUri(croppedImage.path);
                Image.getSize(
                    croppedImage.path,
                    (width, height) => {
                        setImageSize({ width, height });
                    },
                    (error) => {
                        //console.error('Failed to get image size:', error);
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
                    <Text style={styles.headerText}>Scanned Task</Text>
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
                    // Subtract inner padding (16px * 2) from width/height
                    setContainerSize({ width: width - 32, height: height - 32 });
                }}
            >
                <TouchableOpacity onPress={handleCrop} style={styles.innerPadding}>
                    {scaledSize.height > 0 && (
                        <Image
                            style={{
                                width: scaledSize.width,
                                height: scaledSize.height,
                                borderRadius: 12,
                            }}
                            source={{ uri: croppedImageUri }}
                            resizeMode="contain"
                        />
                    )}
                </TouchableOpacity>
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
                        navigation.navigate('scanTask', { initialSelectedSubject: subject });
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
        // paddingHorizontal: 16,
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
        fontFamily: 'Lexend-Light',
        marginLeft: 6,
    },
    container: {
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 8,
        flex: 1,
        marginTop: 16,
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
        // height: 200,
        paddingTop: 16,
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
