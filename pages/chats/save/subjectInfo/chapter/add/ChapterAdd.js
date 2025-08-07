/* eslint-disable react-native/no-inline-styles */
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BackButton } from '../../../../../../components/button/BackButton';
import { MainWrapper } from '../../../../../../components/mainWrapper/MainWrapper';
import { DropdownListModal } from '../../../../../profile/editProfile/EditProfile';
import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { themeSelector } from '../../../../../../redux/selector/theme/themeSelector';
import { CustomInput } from '../../../../../../components/input/Input';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import Toast from 'react-native-toast-message';
import { chapterActions } from '../../../../../../redux/slice/subject/chapter/chapterSlice';
import { chapterSelector } from '../../../../../../redux/selector/subject/chapter/chapterSelector';
import { subjectActions } from '../../../../../../redux/slice/subject/subjectSlice';
import { subjectSelector } from '../../../../../../redux/selector/subject/subjectSelector';
import { useNavigation } from '@react-navigation/native';
import { responsiveStyleWrapper } from '../../../../../../components/responsive/responsiveStyleWrapper';

const schema = yup.object().shape({
    subject: yup.string().required('Please select a subject'),
    chapterName: yup.string().required('Please enter a chapter name'),
});

export const ChapterAdd = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const dispatch = useDispatch();
    const chapterData = useSelector(chapterSelector);
    const subjectData = useSelector(subjectSelector);
    const [subjectList, setSubjectList] = useState([]);
    const [subjectModal, setSubjectModal] = useState(false);
    const navigation = useNavigation();
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            subject: '',
            chapterName: '',
        },
    });
    const onSubmit = (data) => {
        dispatch(chapterActions.createChapter({
            'subject': data?.subject?.toLowerCase(),
            'chapterName': data?.chapterName?.trim(),
        }));
    };
    useEffect(() => {
        if (subjectData?.data?.rows) {
            let arr = [];
            subjectData?.data?.rows?.forEach(element => {
                let obj = {
                    'label': element?.subject?.charAt(0).toUpperCase() + element?.subject?.slice(1).toLowerCase(),
                    'value': element?.subject?.charAt(0).toUpperCase() + element?.subject?.slice(1).toLowerCase(),
                };
                arr.push(obj);
            });
            setSubjectList(arr);
        } else {
            setSubjectList([]);
        }
    }, [subjectData]);
    useEffect(() => {
        if (chapterData?.data?.message && !chapterData?.data?.rows) {
            if (chapterData?.data?.status) {
                Toast.show({
                    position: 'bottom',
                    type: 'success',
                    text1: 'Chapter added successfully.',
                    visibilityTime: 2000,
                    onHide: () => navigation?.goBack(),
                });
            } else {
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: chapterData?.data?.message,
                    visibilityTime: 2000,
                });
            }
        }
    }, [chapterData, navigation]);
    useEffect(() => {
        dispatch(subjectActions.getAllSubjects());
        return () => {
            dispatch(chapterActions.reset());
            dispatch(subjectActions.reset());
        };
    }, [dispatch]);

    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.flexAndBetween}>
                <View>
                    <View style={styles.headerContainer}>
                        <BackButton />
                        <Text style={[styles.headerText, isDark && styles.headerTextDark]}>Add Chapter</Text>
                    </View>

                    <View style={styles.inputContainer}>
                        {/* Subject Dropdown */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, isDark && styles.labelDark]}>Subject</Text>
                            <Controller
                                control={control}
                                name="subject"
                                render={({ field: { value, onChange } }) => (
                                    <TouchableOpacity onPress={() => setSubjectModal(true)} style={[styles.selectBox]}>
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
                                                        require('../../../../../../assets/icons/chevron_down_circle_dark.png') :
                                                        require('../../../../../../assets/icons/chevron_down_circle.png')
                                                }
                                                style={styles.icon}
                                            />
                                        </View>
                                        <DropdownListModal
                                            visible={subjectModal}
                                            onClose={() => setSubjectModal(false)}
                                            data={subjectList}
                                            headerText="Select a Subject"
                                            onSelect={(item) => {
                                                onChange(item.label);
                                                setSubjectModal(false);
                                            }}
                                            selectedValue={value}
                                        />
                                    </TouchableOpacity>
                                )}
                            />
                        </View>

                        {/* Chapter Name Input */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, isDark && styles.labelDark]}>Chapter Name</Text>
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

                {/* Submit Button */}
                <View style={styles.saveButtonContainer}>
                    <TouchableOpacity style={styles.saveButton} onPress={handleSubmit(onSubmit)}>
                        <Text style={styles.saveButtonText}>Add</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </MainWrapper>
    );
};

export const SUBJECTS = [
    { label: 'Mathematics', value: 'Mathematics' },
    { label: 'Physics', value: 'Physics' },
    { label: 'Chemistry', value: 'Chemistry' },
    { label: 'Biology', value: 'Biology' },
    { label: 'History', value: 'History' },
    { label: 'Geography', value: 'Geography' },
    { label: 'English', value: 'English' },
    { label: 'Hindi', value: 'Hindi' },
    { label: 'Computer Science', value: 'Computer Science' },
    { label: 'Economics', value: 'Economics' },
    { label: 'Civics', value: 'Civics' },
    { label: 'Environmental Science', value: 'Environmental Science' },
    { label: 'Social Studies', value: 'Social Studies' },
    { label: 'Sanskrit', value: 'Sanskrit' },
    { label: 'Art', value: 'Art' },
    { label: 'Music', value: 'Music' },
    { label: 'Physical Education', value: 'Physical Education' },
];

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
        gap: 8,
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
    selectBoxDark: {
        // borderColor: '#5A5A6F',
        // backgroundColor: '#414158',
    },
    selectText: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#595963',
    },
    selectTextDark: {
        color: '#fff',
    },
    icon: {
        height: 21,
        width: 21,
        resizeMode: 'contain',
    },
    saveButtonContainer: {
        height: 93,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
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
