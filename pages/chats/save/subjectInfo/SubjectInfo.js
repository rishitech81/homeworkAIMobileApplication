/* eslint-disable react-native/no-inline-styles */
import { useRef, useEffect, useState, Fragment } from 'react';
import {
    Image,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { SubjectList } from './subject/SubjectList';
import { ChapterList } from './chapter/ChapterList';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../../../redux/selector/theme/themeSelector';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { CustomInput } from '../../../../components/input/Input';
import { chatSelector } from '../../../../redux/selector/chat/chatSelector';
import { chatActions } from '../../../../redux/slice/chat/chatSlice';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { responsiveStyleWrapper } from '../../../../components/responsive/responsiveStyleWrapper';
import { subjectActions } from '../../../../redux/slice/subject/subjectSlice';
import { subjectSelector } from '../../../../redux/selector/subject/subjectSelector';

const schema = yup.object().shape({
    subject: yup.string().required('Please select a subject'),
    chapterName: yup.string().required('Please enter a chapter name'),
    title: yup.string().required('Please enter a title'),
});

export const SubjectInfo = ({ open, onClose, selectionMessages, chatId, subject }) => {
    const [isSubject, setIsSubject] = useState(false);
    const [isChapter, setIsChapter] = useState(false);
    const themeMode = useSelector(themeSelector);
    const chatData = useSelector(chatSelector);
    const isDark = themeMode === 'dark';
    const bottomSheetRef = useRef(null);
    const [selectdChapterId, setSelectedChapterId] = useState();
    const subjectData = useSelector(subjectSelector);
    const [defaultSelectedSubject, setDefaultSelectedSubject] = useState();
    const dispatch = useDispatch();
    const navigation = useNavigation();

    const {
        control,
        handleSubmit,
        watch,
        resetField,
        reset,
        formState: { errors },
        setValue,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            subject: subject || '',
            chapterName: '',
            title: '',
        },
        reValidateMode: 'onChange',
    });

    const watchSubject = watch('subject');
    useEffect(() => {
        dispatch(subjectActions.getAllSubjects());
    }, [dispatch]);
    useEffect(() => {
        if (watchSubject) {
            resetField('chapterName');
        }
        console.log(`watchSubject : ${watchSubject}`);
    }, [resetField, watchSubject]);

    // Update form value when subject prop changes
    useEffect(() => {
        if (subjectData?.data?.rows && subject) {
            let findSubject = subjectData?.data?.rows?.filter(e => e?.subject === subject);
            if (findSubject?.length > 0) {
                setDefaultSelectedSubject(subject);
                setValue('subject', subject);
            }
        }
    }, [subject, setValue, subjectData, setDefaultSelectedSubject]);

    useEffect(() => {
        if (!bottomSheetRef.current) { return; }

        if (open) {
            // Only reset chapterName and title, keep the subject value
            reset({
                subject: watchSubject || defaultSelectedSubject || '',
                chapterName: '',
                title: '',
            });
            bottomSheetRef.current.open();
        } else if (!open) {
            bottomSheetRef.current.close();
        }
    }, [dispatch, open, reset, subject, watchSubject, defaultSelectedSubject]);

    const onSaveChat = (data) => {
        let obj = {
            'chapterId': selectdChapterId,
            'chatId': chatId,
            'title': data?.title,
            'chatData': selectionMessages,
        };
        dispatch(chatActions.save(obj));
    };

    useEffect(() => {
        if (chatData?.data?.message) {
            if (chatData?.data?.status) {
                onClose();
                dispatch(chatActions.reset());
                navigation?.navigate('chatSaved');
            } else {
                onClose();
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: chatData?.data?.message,
                    visibilityTime: 2000,
                });
            }
        }
    }, [chatData, navigation, onClose]);

    const onError = (data) => {
        console.log(data);
    };

    return (
        <Fragment>
            <RBSheet
                ref={bottomSheetRef}
                closeOnPressBack
                closeOnPressMask
                dragOnContent={false}
                draggable
                customStyles={{
                    container: {
                        borderTopLeftRadius: 16,
                        borderTopRightRadius: 16,
                        height: 'auto',
                        backgroundColor: isDark ? '#2F2F3F' : '#fff',
                    },
                    draggableIcon: {
                        backgroundColor: '#D9D9D9',
                    },
                }}
                onClose={onClose}
            >
                <View
                    style={styles.contentContainer}
                >
                    <Text style={[styles.heading, isDark && styles.headingDark]}>Save Chat</Text>

                    {/* Subject */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, isDark && styles.labelDark]}>Subject</Text>
                        <Controller
                            control={control}
                            name="subject"
                            render={({ field: { value, onChange } }) => (
                                <TouchableOpacity onPress={() => setIsSubject(true)} style={[styles.selectBox]}>
                                    <CustomInput
                                        placeholder="Select"
                                        readOnly
                                        value={value}
                                        error={errors?.subject?.message || ''}
                                    />
                                    <View style={[styles?.selectBoxIcon, { right: errors?.subject?.message ? 42 : 16 }]}>
                                        <Image
                                            source={
                                                isDark ?
                                                    require('../../../../assets/icons/chevron_down_circle_dark.png') :
                                                    require('../../../../assets/icons/chevron_down_circle.png')
                                            }
                                            style={styles.icon}
                                        />
                                    </View>
                                    <SubjectList
                                        open={isSubject}
                                        onClose={(v) => {
                                            onChange(v);
                                            setIsSubject(false);
                                        }}
                                        selectedValue={value}
                                    />
                                </TouchableOpacity>
                            )}
                        />
                    </View>

                    {/* Chapter */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, isDark && styles.labelDark]}>Chapter</Text>
                        <Controller
                            control={control}
                            name="chapterName"
                            render={({ field: { value, onChange } }) => (
                                <TouchableOpacity onPress={() => setIsChapter(true)} style={[styles.selectBox]}>
                                    <CustomInput
                                        placeholder="Select"
                                        readOnly
                                        value={value}
                                        error={errors?.chapterName?.message || ''}
                                    />
                                    <View style={[styles?.selectBoxIcon, { right: errors?.chapterName?.message ? 42 : 16 }]}>
                                        <Image
                                            source={
                                                isDark ?
                                                    require('../../../../assets/icons/chevron_down_circle_dark.png') :
                                                    require('../../../../assets/icons/chevron_down_circle.png')
                                            }
                                            style={styles.icon}
                                        />
                                    </View>
                                    <ChapterList
                                        open={isChapter}
                                        onClose={(name, id) => {
                                            setSelectedChapterId(id);
                                            onChange(name);
                                            setIsChapter(false);
                                        }}
                                        defaultValue={watchSubject}
                                    />
                                </TouchableOpacity>
                            )}
                        />
                    </View>

                    {/* Title */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, isDark && styles.labelDark]}>Title Of Note</Text>
                        <Controller
                            control={control}
                            name="title"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <CustomInput
                                    placeholder="Enter title"
                                    value={value}
                                    onBlur={onBlur}
                                    onChangeText={onChange}
                                    error={errors?.title?.message || ''}
                                />
                            )}
                        />
                    </View>

                    {/* Save Button */}
                    <View style={[styles.saveButtonContainer, { marginBottom: -16 }]}>
                        <TouchableOpacity onPress={handleSubmit(onSaveChat, onError)} style={styles.saveButton}>
                            <Text style={styles.saveButtonText}>Save</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </RBSheet>
        </Fragment>
    );
};

const styles = responsiveStyleWrapper({
    contentContainer: {
        padding: 16,
        marginTop: -8,
        gap: 12,
    },
    heading: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        textAlign: 'center',
        color: '#252538',
    },
    headingDark: {
        color: '#FFFFFF',
    },
    inputGroup: {
        flexDirection: 'column',
        gap: 8,
    },
    label: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#252538',
    },
    labelDark: {
        color: '#FFFFFF',
    },
    selectBox: {
        position: 'relative',
    },
    selectBoxIcon: {
        position: 'absolute',
        right: 16,
        top: 0,
        bottom: 0,
        height: 56,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectText: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#595963',
    },
    selectTextDark: {
        color: '#F2F2F2',
    },
    icon: {
        height: 21,
        width: 21,
        resizeMode: 'contain',
    },
    textInput: {
        height: 56,
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 8,
        paddingHorizontal: 16,
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#595963',
    },
    saveButtonContainer: {
        height: 93,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: -8,
        marginHorizontal: -16,
    },
    saveButton: {
        height: 50,
        width: '60%',
        flexDirection: 'row',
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
});
