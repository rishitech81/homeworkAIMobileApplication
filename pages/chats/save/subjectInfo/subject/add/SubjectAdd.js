/* eslint-disable react-native/no-inline-styles */
import { StyleSheet, Text, TouchableOpacity, View, Image, FlatList } from 'react-native';
import { BackButton } from '../../../../../../components/button/BackButton';
import { MainWrapper } from '../../../../../../components/mainWrapper/MainWrapper';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../../../../../redux/selector/theme/themeSelector';
import { subjectSelector } from '../../../../../../redux/selector/subject/subjectSelector';
import { genImageSelector } from '../../../../../../redux/selector/image/imageSelector';
import { subjectActions } from '../../../../../../redux/slice/subject/subjectSlice';
import { genImageActions } from '../../../../../../redux/slice/image/imageSlice';
import { CustomInput } from '../../../../../../components/input/Input';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useCallback, useEffect, useState } from 'react';
import { ErrorMessage } from '../../../../../../components/error/ErrorMessage';
import Toast from 'react-native-toast-message';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { responsiveStyleWrapper } from '../../../../../../components/responsive/responsiveStyleWrapper';
import LottieView from 'lottie-react-native';

const schema = yup.object().shape({
    subject: yup.string().required('Please enter a subject name'),
    chapterName: yup.string().required('Please enter a chapter name'),
    subjectImage: yup.string().required('Please select a subject image'),
});

export const SubjectAdd = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const dispatch = useDispatch();
    const imageData = useSelector(genImageSelector);
    const subjectData = useSelector(subjectSelector);
    const [selectedImage, setSelectedImage] = useState(null);
    const navigation = useNavigation();
    const [isRegenerate, setIsRegenerate] = useState(false);
    const [generateDisabled, setGenerateDisabled] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const {
        control,
        handleSubmit,
        watch,
        formState: { errors },
        setValue,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            subject: '',
            chapterName: '',
        },
        reValidateMode: 'onChange',
    });

    const subjectNameValue = watch('subject');

    const handleGenerate = () => {
        if (subjectNameValue) {
            setGenerateDisabled(true);
            dispatch(genImageActions.genImage({ subject: subjectNameValue }));
            setIsRegenerate(true);
        }
    };

    const onSubmit = (data) => {
        // console.log({
        //     ...data,
        //     'subject': data?.subject?.trim(),
        //     'chapterName': data?.chapterName?.trim(),
        // });
        setIsLoading(true)
        dispatch(subjectActions.createSubject({
            ...data,
            'subject': data?.subject?.trim(),
            'chapterName': data?.chapterName?.trim(),
        }));
        setIsLoading(false)
        console.log({
            ...data,
            'subject': data?.subject?.trim(),
            'chapterName': data?.chapterName?.trim(),
        });
    };
    useEffect(() => {
        if (subjectData?.data?.message && !subjectData?.data?.rows) {
            if (subjectData?.data?.status) {
                Toast.show({
                    position: 'bottom',
                    type: 'success',
                    text1: subjectData?.data?.message,
                    visibilityTime: 2000,
                    onHide: () => navigation.goBack(),
                });
            } else {
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: subjectData?.data?.message,
                    visibilityTime: 2000,
                });
            }
        }
        console.log(subjectData);
    }, [navigation, subjectData]);
    useFocusEffect(
        useCallback(() => {
            dispatch(subjectActions.reset());
            dispatch(genImageActions.reset());
        }, [dispatch])
    );
    useEffect(() => {
        if (imageData?.data?.status === true || imageData?.data?.status === false) {
            setGenerateDisabled(false);
            if (imageData?.data?.message) {
                setSelectedImage(imageData?.data?.message);
                setValue('subjectImage', imageData?.data?.message, { shouldValidate: true });
            }
        }
    }, [imageData, setValue]);

    const renderImageItem = ({ item }) => (
        <Controller
            control={control}
            name="subjectImage"
            render={({ field: { onChange } }) => (
                <TouchableOpacity onPress={() => {
                    setSelectedImage(item);
                    onChange(item);
                }} style={[styles.imageWrapper, selectedImage === item && styles.selectedImage]}>
                    <Image
                        source={{ uri: item }}
                        style={[
                            styles.generatedImage,
                        ]}
                        resizeMode="cover"
                    />
                </TouchableOpacity>
            )}
        />
    );

    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.flexAndBetween}>
                <View>
                    <View style={[styles.headerContainer]}>
                        <BackButton />
                        <Text style={[styles.headerText, isDark && styles.headerTextDark]}>Add Subject</Text>
                    </View>

                    <View style={styles.inputContainer}>
                        {/* Subject Name */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, isDark && styles.labelDark]}>Subject Name</Text>
                            <View style={styles.textInputContainer}>
                                <Controller
                                    control={control}
                                    name="subject"
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <CustomInput
                                            placeholder="Type here"
                                            value={value}
                                            onBlur={onBlur}
                                            onChangeText={onChange}
                                            error={errors?.subject?.message || ''}
                                        />
                                    )}
                                />
                                <View style={styles.absoluteContainer}>
                                    <TouchableOpacity
                                        style={[styles.generateButton, isDark && styles.generateButtonDark]}
                                        onPress={handleGenerate}
                                        disabled={generateDisabled}
                                    >
                                        <Text style={styles.generateButtonText}>{isRegenerate ? 'Regenerate' : 'Generate'} Image</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>

                        {/* Generated Images */}
                        {imageData?.isFetching ?
                            <View style={{ paddingVertical: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                                <Image style={{ height: 53, width: 53, resizeMode: 'contain' }} source={require('../../../../../../assets/gif/searching.gif')} />
                            </View> :
                            imageData?.data?.message?.length > 0 && (
                                <FlatList
                                    horizontal
                                    data={[imageData?.data?.message]}
                                    keyExtractor={(item, index) => `${item}-${index}`}
                                    renderItem={renderImageItem}
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={styles.imageList}
                                />
                            )}
                        {
                            !errors?.subject?.message &&
                            errors?.subjectImage?.message &&
                            <ErrorMessage message={errors?.subjectImage?.message} />
                        }
                        {/* Chapter Name */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, isDark && styles.labelDark]}>Chapter Name</Text>
                            <View style={styles.textInputContainer}>
                                <Controller
                                    control={control}
                                    name="chapterName"
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <CustomInput
                                            placeholder="Type here"
                                            value={value}
                                            onBlur={onBlur}
                                            onChangeText={onChange}
                                            error={errors?.chapterName?.message || ''}
                                        />
                                    )}
                                />
                            </View>
                        </View>
                    </View>
                </View>

                {/* Submit Button */}
                <View style={styles.saveButtonContainer}>
                    <TouchableOpacity style={styles.saveButton} onPress={handleSubmit(onSubmit)}>
                        <Text style={styles.saveButtonText}>Add</Text>
                    </TouchableOpacity>
                </View>
            </View>
            {/* {isLoading ? <View
                          style={[
                            styles.aiContainer,
                            {
                              paddingTop: 8,
                            },
                          ]}>
                          <View
                            style={[
                              styles.aiMessage,
                              isDark && styles.aiMessageDark,
                              {backgroundColor: 'transparent'},
                            ]}>
                            <LottieView
                              source={
                                isDark
                                  ? require('../../../../../../assets/lottie/chat_loading.json')
                                  : require('../../../../../../assets/lottie/chat_loading_light.json')
                              }
                              autoPlay
                              loop
                              duration={1000}
                              style={{
                                width: 10,
                                height: 10,
                                marginLeft: 16,
                                transform: [{scale: 8}],
                              }}
                            />
                          </View>
                        </View>:null} */}
        </MainWrapper>
    );
};

const styles = responsiveStyleWrapper({
    main: {
        justifyContent: 'flex-start',
        paddingHorizontal: 0,
        paddingVertical: 0,
    },
    flexAndBetween: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    headerContainer: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
        padding: 16,
    },
    headerText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        color: '#252538',
    },
    headerTextDark: {
        color: '#fff',
    },
    inputContainer: {
        paddingTop: 8,
        paddingHorizontal: 16,
        flexDirection: 'column',
        position: 'relative',
    },
    inputGroup: {
        flexDirection: 'column',
        gap: 8,
        marginBottom: 12,
    },
    label: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#252538',
    },
    labelDark: {
        color: '#FFFFFF',
    },
    textInputContainer: {},
    absoluteContainer: {
        position: 'absolute',
        right: 6,
        top: 5,
        justifyContent: 'center',
    },
    generateButton: {
        height: 44,
        backgroundColor: '#FFF6E7',
        borderRadius: 7,
        paddingHorizontal: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    generateButtonDark: {
        backgroundColor: '#414158',
    },
    generateButtonText: {
        color: '#FF7F23',
        fontFamily: 'Lexend-Medium',
        fontSize: 12,
    },
    imageList: {
        paddingBottom: 4,
        gap: 12,
    },
    imageWrapper: {
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 4,
        borderColor: 'transparent',
    },
    selectedImage: {
        borderColor: 'rgba(255, 127, 35, 0.25)',
    },
    generatedImage: {
        width: 80,
        height: 80,
        borderRadius: 8,
    },
    saveButtonContainer: {
        height: 93,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: -16,
        marginBottom:45
    },
    saveButton: {
        height: 50,
        width: '60%',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 28,
        backgroundColor: '#FF7F23',
    },
    saveButtonText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        color: '#fff',
    },
    aiContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  aiMessage: {
    backgroundColor: '#FFF6E7',
    borderTopRightRadius: 17.48,
    borderBottomLeftRadius: 17.48,
    borderBottomRightRadius: 17.48,
    width: '90%',
    paddingHorizontal: 12,
    position: 'relative',
    marginBottom: 12,
  },
  aiMessageDark: {
    backgroundColor: '#FFE1B8',
  },
});
