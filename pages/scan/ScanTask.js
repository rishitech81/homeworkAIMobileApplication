import { useEffect, useState, useRef, useCallback } from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet, Image,
    Platform, ActivityIndicator, Dimensions,
    ScrollView,
    UIManager,
    findNodeHandle,
} from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import ImageEditor from '@react-native-community/image-editor';
import OverlayMask from '../../components/scanner/OverlayMask';
import ImageCropPicker from 'react-native-image-crop-picker';
import Toast from 'react-native-toast-message';
import { BackButton } from '../../components/button/BackButton';

export default function ScanTaskScreen({ navigation, route }) {
    const previousData = route?.params;
    const device = useCameraDevice('back');
    const { hasPermission, requestPermission } = useCameraPermission();
    const cameraRef = useRef(null);
    const [cameraPreviewLayout, setCameraPreviewLayout] = useState(null);
    const [frameLayout, setFrameLayout] = useState({
        x: 24,
        width: Dimensions.get('window').width - 72,
        height: 320,
        y: 100,
    });
    const [isProcessing, setIsProcessing] = useState(false);
    const [flashMode, setFlashMode] = useState('off');
    const [selectedSubject, setSelectedSubject] = useState('');
    const scrollViewRef = useRef(null);
    const chipRefs = useRef([]);

    const subjects = ['Chemistry', 'Physics', 'Accounting', 'Programming'];

    const scrollToSubject = (index) => {
        chipRefs.current[index]?.measure((x, y, width, height, pageX, pageY) => {
            scrollViewRef.current?.scrollTo({
                x: pageX - 100,
                animated: true,
            });
        });
    };
    useEffect(() => {
        if (previousData?.initialSelectedSubject) {
            const subject = previousData.initialSelectedSubject;
            setSelectedSubject(subject);
            setTimeout(() => {
                const index = subjects.findIndex((s) => s === subject);
                if (index !== -1) {
                    scrollToSubject(index);
                }
            }, 50);
        }
    }, [previousData?.initialSelectedSubject]);

    const takePicture = async () => {
        if (!selectedSubject) {
            Toast.show({
                position: 'bottom',
                type: 'error',
                text1: 'Please select a subject before scanning.',
                visibilityTime: 2000,
            });
            return;
        }
        if (!cameraRef.current) { return; }
        setIsProcessing(true);

        try {
            const photo = await cameraRef.current.takePhoto({ flash: flashMode });
            await new Promise(resolve => setTimeout(resolve, 100));
            const croppedImage = await cropWithImageEditor(photo.path);

            if (croppedImage) {
                navigation.navigate('scannedTask', { image: croppedImage, text: selectedSubject ? `Solve this ${selectedSubject?.toLowerCase()} problem for me` : '', subject: selectedSubject });
            }
        } catch (error) {
            //console.error('Error taking photo:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    const cropWithImageEditor = async (imagePath) => {
        try {
            if (!frameLayout) { return imagePath; }

            const imageSize = await getImageSize(imagePath);
            const screenWidth = Dimensions.get('window').width;
            const screenHeight = Dimensions.get('window').height;

            const isLandscapeImage = imageSize.width > imageSize.height;
            const isLandscapeScreen = screenWidth > screenHeight;

            // Scale factors for width and height between image and screen
            let scaleX, scaleY, cropX, cropY, cropWidth, cropHeight;

            if (isLandscapeImage === isLandscapeScreen) {
                // Same orientation (portrait/landscape)
                scaleX = imageSize.width / screenWidth;
                scaleY = imageSize.height / screenHeight;

                cropX = frameLayout.x * scaleX;
                cropY = frameLayout.y * scaleY;
                cropWidth = frameLayout.width * scaleX;
                cropHeight = frameLayout.height * scaleY;

            } else {
                // Different orientation, image rotated 90 or 270 degrees
                // We need to swap and transform coordinates properly

                scaleX = imageSize.width / screenHeight;
                scaleY = imageSize.height / screenWidth;

                // Because image rotated, x on screen maps to y on image, and vice versa
                cropX = frameLayout.y * scaleX;
                cropY = (screenWidth - frameLayout.x - frameLayout.width) * scaleY;
                cropWidth = frameLayout.height * scaleX;
                cropHeight = frameLayout.width * scaleY;
            }

            const cropData = {
                offset: { x: cropX, y: cropY },
                size: { width: cropWidth, height: cropHeight },
                displaySize: { width: frameLayout.width, height: frameLayout.height },
                resizeMode: 'contain',
            };

            const croppedImageUri = await ImageEditor.cropImage(
                Platform.OS === 'android' ? `file://${imagePath}` : imagePath,
                cropData
            );

            return croppedImageUri;
        } catch (e) {
            console.log('Cropping failed with ImageEditor', e);
            return imagePath;
        }
    };

    const getImageSize = (imagePath) => {
        return new Promise((resolve, reject) => {
            Image.getSize(
                Platform.OS === 'android' ? `file://${imagePath}` : imagePath,
                (width, height) => resolve({ width, height }),
                (error) => reject(error)
            );
        });
    };
    const openGallery = () => {
        if (!selectedSubject) {
            Toast.show({
                position: 'bottom',
                type: 'error',
                text1: 'Please select a subject before scanning.',
                visibilityTime: 2000,
                swipeable: false,
            });
        } else {
            ImageCropPicker.openPicker({
                mediaType: 'photo',
                cropping: false,
            })
                .then(image => {
                    const imagePath = Platform.OS === 'android' ? image.path : image.sourceURL || image.path;
                    navigation.navigate('scannedTask', { image: { uri: imagePath }, text: selectedSubject ? `Solve this ${selectedSubject?.toLowerCase()} problem for me` : '', subject: selectedSubject });
                })
                .catch(error => {
                    if (error.code !== 'E_PICKER_CANCELLED') {
                        //console.error('Gallery access error:', error);
                    }
                });
        }
    };

    const toggleFlash = useCallback(() => {
        setFlashMode(prev => prev === 'off' ? 'on' : 'off');
    }, []);

    useEffect(() => {
        if (!hasPermission) {
            requestPermission();
        }
    }, [hasPermission, requestPermission]);

    if (!hasPermission) {
        return (
            <MainWrapper style={styles.mainPaddingRemove}>
                <Text style={styles.permissionText}>
                    Camera permission is required to scan tasks
                </Text>
                <TouchableOpacity onPress={requestPermission}>
                    <Text style={styles.permissionButton}>Grant Permission</Text>
                </TouchableOpacity>
            </MainWrapper>
        );
    }

    if (!device) {
        return (
            <MainWrapper style={styles.mainPaddingRemove}>
                <Text style={styles.errorText}>Camera device not available</Text>
            </MainWrapper>
        );
    }

    return (
        <MainWrapper style={styles.mainPaddingRemove}>
            {/* Camera Background */}
            <View style={styles.cameraContainer} onLayout={(e) => setCameraPreviewLayout(e.nativeEvent.layout)}>
                <Camera
                    style={StyleSheet.absoluteFill}
                    device={device}
                    isActive={true}
                    photo={true}
                    ref={cameraRef}
                    flash={flashMode}
                />
            </View>

            {/* Overlay with transparent mask */}
            <View style={styles.overlayContainer}>
                <OverlayMask
                    setFrameLayout={(v) => {
                        setFrameLayout(v);
                        console.log(v);
                    }}
                    initialWidth={frameLayout?.width}
                    initialHeight={frameLayout?.height}
                    initialY={frameLayout?.y}
                />
            </View>

            {/* Header */}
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

            {/* Bottom Controls */}
            <View style={styles.bottomControls}>
                <ScrollView horizontal
                    ref={scrollViewRef}
                    showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
                    <View style={styles.subjectContainer}>
                        {subjects?.map((elem, index) => {
                            return (
                                <TouchableOpacity
                                    key={index}
                                    ref={(ref) => (chipRefs.current[index] = ref)}
                                    onPress={() => { setSelectedSubject(elem); scrollToSubject(index); }}
                                    style={[styles.subjectChip, selectedSubject === elem && styles.selectedSubjectChip]}>
                                    <Text style={[styles.subjectChipText, selectedSubject === elem && styles.selectedSubjectChipText]}>{elem}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </ScrollView>
                <View style={styles.bottomControlsActions}>
                    <TouchableOpacity
                        style={styles.captureOtherButtons}
                        onPress={openGallery}
                    >
                        <Image source={require('../../assets/icons/image_galary.png')} />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={takePicture} disabled={isProcessing}>
                        {isProcessing ? (
                            <ActivityIndicator size="large" color="#FFFFFF" />
                        ) : (
                            <Image source={require('../../assets/icons/capture.png')} />
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.captureOtherButtons}
                        onPress={toggleFlash}
                    >
                        <Image
                            source={require('../../assets/icons/flash.png')}
                            style={flashMode === 'on' ? styles.flashActive : null}
                        />
                    </TouchableOpacity>
                </View>
            </View>
        </MainWrapper>
    );
}

const styles = StyleSheet.create({
    mainPaddingRemove: {
        paddingHorizontal: 0,
        paddingVertical: 0,
        flex: 1,
    },
    cameraContainer: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 1,
    },
    overlayContainer: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 2,
    },
    positionAbsoluteTop: {
        position: 'absolute',
        top: 16,
        left: 16,
        right: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 3,
    },
    bottomControls: {
        position: 'absolute',
        bottom: 24,
        left: 16,
        right: 16,
        zIndex: 3,
        gap: 24,
    },
    bottomControlsActions: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        height: 64,
    },
    captureOtherButtons: {
        height: 48,
        width: 48,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerText: {
        fontFamily: 'Lexend-SemiBold',
        fontSize: 24,
        fontWeight: '600',
        color: '#fff',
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
    permissionText: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 20,
    },
    permissionButton: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
        padding: 10,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 5,
    },
    errorText: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
    },
    flashActive: {
        tintColor: 'yellow',
    },
    subjectContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 16,
        flexWrap: 'nowrap',
        marginBottom: 16,
    },
    subjectChip: {
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
        paddingVertical: 8,
        paddingHorizontal: 17,
        borderRadius: 17.48,
    },
    selectedSubjectChip: {
        backgroundColor: '#FF7F23',
    },
    selectedSubjectChipText: {
        color: '#fff',
    },
    subjectChipText: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#252538',
    },
    subjectChipTextDark: {
        color: '#F2F2F2',
    },
});
