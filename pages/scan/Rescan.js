import { useEffect, useState, useRef, useCallback } from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet, Image,
    Platform, ActivityIndicator, Dimensions,
    ScrollView, StatusBar,
} from 'react-native';
import { Camera, useCameraDevice, useCameraFormat, useCameraPermission } from 'react-native-vision-camera';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import ImageCropPicker from 'react-native-image-crop-picker';
import Toast from 'react-native-toast-message';
import { BackButton } from '../../components/button/BackButton';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';
import { adminSubjectSelector } from '../../redux/selector/subject/adminSubjectSelector';
import { useSelector } from 'react-redux';

export default function Rescan({ navigation, route ,onAsk,onClose,sel_subject}) {
    const previousData = route?.params;
    const device = useCameraDevice('back');
    const format = useCameraFormat(device, [
        { photoResolution: { width: 1280, height: 720 } },
    ]);
    const { hasPermission, requestPermission } = useCameraPermission();
    const [adminSubjectData, setAdminSubjectData] = useState([]);
    const adminSubjectSelectData = useSelector(adminSubjectSelector);
    const cameraRef = useRef(null);
    const [frameLayout, setFrameLayout] = useState({
        x: 36,
        width: Dimensions.get('window').width - 72,
        height: 320,
        y: 100,
    });
    const [isProcessing, setIsProcessing] = useState(false);
    const [flashMode, setFlashMode] = useState('off');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [screenOrientation, setScreenOrientation] = useState(
        Dimensions.get('window').height >= Dimensions.get('window').width ? 'PORTRAIT' : 'LANDSCAPE'
    );
    const scrollViewRef = useRef(null);
    const chipRefs = useRef([]);

    useEffect(() => {
        if (adminSubjectSelectData?.data?.rows && adminSubjectSelectData?.data?.rows instanceof Array && adminSubjectSelectData?.data?.rows?.length > 0) {
            setAdminSubjectData(adminSubjectSelectData?.data?.rows?.map(e => e?.subject));
        }
    }, [adminSubjectSelectData]);

    useEffect(() => {
        requestPermission();

        const orientationHandler = ({ window }) => {
            const isPortrait = window.height >= window.width;
            setScreenOrientation(isPortrait ? 'PORTRAIT' : 'LANDSCAPE');
        };

        Dimensions.addEventListener('change', orientationHandler);

        // return () => {
        //     Dimensions.removeEventListener('change', orientationHandler);
        // };
    }, [requestPermission]);
    useEffect(() => {
        console.log(`screenOrientation : ${screenOrientation}`);
    }, [screenOrientation]);

    useEffect(() => {
        if (previousData?.initialSelectedSubject) {
            const subject = previousData.initialSelectedSubject;
            setSelectedSubject(subject);
            setTimeout(() => {
                const index = adminSubjectData.findIndex((s) => s === subject);
                if (index !== -1) {
                    chipRefs.current[index]?.measure((x, y, width, height, pageX) => {
                        scrollViewRef.current?.scrollTo({ x: pageX - 100, animated: true });
                    });
                }
            }, 50);
        }
    }, [previousData?.initialSelectedSubject, adminSubjectData]);

    useEffect(()=> {
        setSelectedSubject(sel_subject)
    },[])

    const toggleFlash = useCallback(() => {
        setFlashMode(prev => (prev === 'off' ? 'on' : 'off'));
    }, []);
    const takePicture = async () => {
        if (!cameraRef.current) { return; }
        setIsProcessing(true);

        try {
            const photo = await cameraRef.current.takePhoto({
                flash: flashMode,
                skipMetadata: true,
            });
            const imagePath = Platform.OS === 'android' ? `file://${photo.path}` : photo.path;
            const cropped = await ImageCropPicker.openCropper({
                path: imagePath,
                freeStyleCropEnabled: true,
                mediaType: 'photo',
                cropping: true,
                showCropFrame: false,
                showCropGuidelines: false,
                enableRotationGesture: true,
            });

            const croppedPath = Platform.OS === 'android' ? cropped.path : cropped.sourceURL || cropped.path;
                    onAsk({
                initialImage: { uri: croppedPath },
                initialMessage: selectedSubject
                    ? `Solve this ${selectedSubject} problem for me`
                    : 'Solve this problem for me',
                subject: selectedSubject ?? '',
                contentType: 'image',
            })

            
            // navigation.navigate('scannedTask', {
            //     image: { uri: croppedPath },
            //     text: selectedSubject
            //         ? `Solve this ${selectedSubject} problem for me`
            //         : 'Solve this problem for me',
            //     subject: selectedSubject ?? '',
            // });

        } catch (error) {
            console.log('Capture error:', error);
            if (error.code !== 'E_PICKER_CANCELLED') {
                Toast.show({
                    type: 'error',
                    text1: 'Failed to capture image',
                    text2: error.message,
                });
            }
        } finally {
            setIsProcessing(false);
        }
    };

    const openGallery = () => {
        ImageCropPicker.openPicker({
            freeStyleCropEnabled: true,
            mediaType: 'photo',
            cropping: true,
            showCropFrame: false,
            showCropGuidelines: false,
            enableRotationGesture: true,
        }).then(image => {
            const imagePath = Platform.OS === 'android' ? image.path : image.sourceURL || image.path;
            onAsk({
                initialImage: { uri: imagePath },
                initialMessage: selectedSubject
                    ? `Solve this ${selectedSubject} problem for me`
                    : 'Solve this problem for me',
                subject: selectedSubject ?? '',
                contentType: 'image',
            })
            // navigation.navigate('scannedTask', {
            //     image: { uri: imagePath },
            //     text: selectedSubject
            //         ? `Solve this ${selectedSubject} problem for me`
            //         : 'Solve this problem for me',
            //     subject: selectedSubject ?? '',
            // });
        }).catch(error => {
            if (error.code !== 'E_PICKER_CANCELLED') {
                console.log('Gallery error:', error);
            }
        });
    };

    if (!hasPermission) {
        return (
            <MainWrapper>
                <Text>Camera permission is required</Text>
                <TouchableOpacity onPress={requestPermission}>
                    <Text>Grant Permission</Text>
                </TouchableOpacity>
            </MainWrapper>
        );
    }

    if (!device) {
        return (
            <MainWrapper>
                <Text>No camera device found</Text>
            </MainWrapper>
        );
    }

    return (
        <MainWrapper>
            <StatusBar backgroundColor={'#fff'} barStyle={'dark-content'} />
            <View style={styles.cameraContainer}>
                <Camera
                    style={StyleSheet.absoluteFill}
                    device={device}
                    isActive={true}
                    photo={true}
                    ref={cameraRef}
                    flash={flashMode}
                    format={format}
                    photoQualityBalance="quality"
                    orientation="portrait"
                />
            </View>

            <View style={styles.positionAbsoluteTop}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <BackButton onPress={()=> onClose()} />
                    <Text style={styles.headerText}>Scan The Task</Text>
                </View>
            </View>

            <View style={styles.bottomControls}>
                <ScrollView horizontal ref={scrollViewRef} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
                    <View style={styles.subjectContainer}>
                        {adminSubjectData?.map((elem, index) => (
                            <TouchableOpacity
                                key={index}
                                ref={(ref) => (chipRefs.current[index] = ref)}
                                onPress={() => {
                                    setSelectedSubject(elem);
                                    chipRefs.current[index]?.measure((x, y, width, height, pageX) => {
                                        scrollViewRef.current?.scrollTo({ x: pageX - 100, animated: true });
                                    });
                                }}
                                style={[
                                    styles.subjectChip,
                                    selectedSubject === elem && styles.selectedSubjectChip,
                                ]}
                            >
                                <Text style={[
                                    styles.subjectChipText,
                                    selectedSubject === elem && styles.selectedSubjectChipText,
                                ]}>
                                    {elem}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>

                <View style={styles.bottomControlsActions}>
                    <TouchableOpacity style={styles.captureOtherButtons} onPress={openGallery}>
                        <Image source={require('../../assets/icons/image_galary.png')} />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={takePicture} disabled={isProcessing}>
                        {isProcessing ? (
                            <ActivityIndicator size="large" color="#FFFFFF" />
                        ) : (
                            <Image source={require('../../assets/icons/capture.png')} />
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.captureOtherButtons} onPress={toggleFlash}>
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

const styles = responsiveStyleWrapper({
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
        // textTransform: 'capitalize',
    },
    subjectChipTextDark: {
        color: '#F2F2F2',
    },
});
