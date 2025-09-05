import { useDispatch, useSelector } from 'react-redux';
import { MainWrapper } from '../../../components/mainWrapper/MainWrapper';
import { themeSelector } from '../../../redux/selector/theme/themeSelector';
import { Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { BackButton } from '../../../components/button/BackButton';
import { getAccountSelector } from '../../../redux/selector/account/getAccountSelector';
import { accountSelector } from '../../../redux/selector/account/accountSelector';
import { accountActions } from '../../../redux/slice/account/accountSlice';
import {
    Modal,
    FlatList,
} from 'react-native';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { CustomInput } from '../../../components/input/Input';
import { PhoneInput } from '../../../components/input/PhoneInput';
import { SelectInput } from '../../../components/input/SelectInput';
import Toast from 'react-native-toast-message';
import { getAccountActions } from '../../../redux/slice/account/getAccountSlice';
import { responsiveStyleWrapper } from '../../../components/responsive/responsiveStyleWrapper';
const { width } = Dimensions.get('window');
const validationSchema = Yup.object().shape({
    userName: Yup.string(),
    email: Yup.string().email('Invalid email format').required('Email is required'),
    contactNumber: Yup.string().required('Contact number is required')
        .matches(/^[0-9]+$/, 'Only digits are allowed')
        .length(10, 'Contact number must be 10 digits'),
    grade: Yup.string(),
    state: Yup.string(),
});
export const EditProfile = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const navigation = useNavigation();
    const authData = useSelector(getAccountSelector);
    const updatedData = useSelector(accountSelector);
    const [stateModal, setStateModal] = useState(false);
    const [gradeModal, setGradeModal] = useState(false);
    const [phoneModal, setPhoneModal] = useState(false);
    const [selected, setSelected] = useState(null);
    const dispatch = useDispatch();
    useFocusEffect(
        useCallback(() => {
            dispatch(getAccountActions.getDetails());
        }, [dispatch])
    );
    useEffect(() => {
        dispatch(accountActions.reset());
    }, [dispatch]);
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            userName: authData?.data?.data?.name ?? '',
            email: authData?.data?.data?.email ?? '',
            contactNumber: authData?.data?.data?.contactNumber?.split(' ')[1] ?? '',
            grade: authData?.data?.data?.grade ?? '',
            state: authData?.data?.data?.state ?? '',
        },
        mode: 'onChange',
    });
    const onSubmit = (data) => {
        let temp = { ...data, 'contactNumber': `${selected?.value || '+91'} ${data?.contactNumber}` };
        // console.log(temp);
        dispatch(accountActions.updateDetails(temp));
    };
    useEffect(() => {
        console.log(updatedData);
        if (updatedData?.data) {
            if (updatedData?.data?.status) {
                Toast.show({
                    position: 'bottom',
                    type: 'success',
                    text1: updatedData?.data?.message,
                    visibilityTime: 2000,
                    onHide: () => {
                        dispatch(accountActions?.reset());
                        navigation.goBack();
                    },
                });
            } else if (updatedData?.data?.message || updatedData?.data?.status === false) {
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: updatedData?.data?.message,
                    visibilityTime: 2000,
                    onHide: () => {
                        dispatch(accountActions?.reset());
                    },
                });
            } else if (updatedData?.data?.status === false) {
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: "Something wen't wrong.",
                    visibilityTime: 2000,
                    onHide: () => {
                        dispatch(accountActions?.reset());
                    },
                });
            }
        }
    }, [dispatch, navigation, updatedData]);
    return (
        <MainWrapper isDark={isDark} style={styles?.main}>
            <View style={styles.headerContainer}>
                <View style={styles.headerTitleContainer}>
                    <BackButton />
                    <Text style={[styles.headerTitle, isDark && styles.headerTitleDark]}>Edit Profile</Text>
                </View>
                <TouchableOpacity onPress={handleSubmit(onSubmit)}>
                    <Text style={[styles?.saveButtonText, isDark && styles?.saveButtonTextDark]}>Save</Text>
                </TouchableOpacity>
            </View>
            <ScrollView style={styles?.scrollView} contentContainerStyle={styles?.scrollViewContent}>
                <View style={styles?.formWrapper}>
                    <View style={styles?.formContainer}>
                        <Controller
                            control={control}
                            name="username"
                            render={() => (
                                <Fragment>
                                    <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>Username</Text>
                                    <CustomInput
                                        placeholder="Username"
                                        readOnly
                                        value={authData?.data?.data?.name ?? 'N/A'}
                                    />
                                </Fragment>
                            )}
                        />
                    </View>
                    <View style={styles?.formContainer}>
                        <Controller
                            control={control}
                            name="email"
                            render={() => (
                                <Fragment>
                                    <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>Email</Text>
                                    <CustomInput
                                        placeholder="Email"
                                        readOnly
                                        value={authData?.data?.data?.email ?? 'N/A'}
                                    />
                                </Fragment>
                            )}
                        />
                        {/* <TouchableOpacity style={[styles?.actionButton]}>
                            <Text style={[styles?.actionButtonText, isDark && styles?.actionButtonTextDark]}>Change email address</Text>
                        </TouchableOpacity> */}
                    </View>
                    <View style={styles?.formContainer}>
                        <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>Password</Text>
                        <CustomInput
                            placeholder="Password"
                            eyeOff
                            readOnly
                            value={authData?.data?.data?.password ?? 'N/A'}
                        />
                        <TouchableOpacity onPress={() => {
                            navigation?.navigate('changePassword');
                        }} style={[styles?.actionButton]}>
                            <Text style={[styles?.actionButtonText, isDark && styles?.actionButtonTextDark]}>Change Password</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles?.formContainer}>
                        <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>Phone No.</Text>
                        <Controller
                            control={control}
                            name="contactNumber"
                            render={({ field: { value, onChange } }) => (
                                <Fragment>
                                    <PhoneInput
                                        value={value}
                                        onChangeText={onChange}
                                        onSelectCountry={() => setPhoneModal(true)}
                                        selectedCountry={{ value: selected?.value || '+91' }}
                                        placeholder="Enter phone number"
                                        error={errors?.contactNumber?.message}
                                        success={false}
                                    />
                                    <DropdownListModal
                                        visible={phoneModal}
                                        onClose={() => setPhoneModal(false)}
                                        data={PHONES}
                                        onSelect={(item) => setSelected(item)}
                                        selectedValue={selected?.value ?? PHONES[0]?.value}
                                        headerText="Select a Dialing Codes"
                                    />
                                </Fragment>
                            )}
                        />
                        {/* <TouchableOpacity style={[styles?.actionButton]}>
                            <Text style={[styles?.actionButtonText, isDark && styles?.actionButtonTextDark]}>
                                Change Phone no.
                            </Text>
                        </TouchableOpacity> */}
                    </View>
                    <View style={styles?.formContainer}>
                        <Controller
                            control={control}
                            name="state"
                            render={({ field: { value, onChange } }) => (
                                <Fragment>
                                    <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>State</Text>
                                    <SelectInput
                                        value={value}
                                        onPress={() => setStateModal(true)}
                                        placeholder="Select a State"
                                        error={errors?.state?.message}
                                    />
                                    <DropdownListModal
                                        visible={stateModal}
                                        onClose={() => setStateModal(false)}
                                        data={STATES}
                                        onSelect={(item) => onChange(item?.value)}
                                        selectedValue={value}
                                        headerText="Select a State"
                                    />
                                </Fragment>
                            )}
                        />
                    </View>
                    <View style={styles?.formContainer}>
                        <Controller
                            control={control}
                            name="grade"
                            render={({ field: { value, onChange } }) => (
                                <Fragment>
                                    <Text style={[styles?.formLabel, isDark && styles?.formLabelDark]}>Grade You Belong To</Text>
                                    <SelectInput
                                        value={value}
                                        onPress={() => setGradeModal(true)}
                                        placeholder="Select a Grade"
                                        error={errors?.grade?.message}
                                    />
                                    <DropdownListModal
                                        visible={gradeModal}
                                        onClose={() => setGradeModal(false)}
                                        data={GRADES}
                                        onSelect={(item) => onChange(item?.value)}
                                        selectedValue={value}
                                        headerText="Select a Grade"
                                    />
                                </Fragment>
                            )}
                        />
                    </View>
                </View>
            </ScrollView>
        </MainWrapper>
    );
};
export const GRADES = [
    // Primary & Secondary
    { label: '1st class', value: '1st class' },
    { label: '2nd class', value: '2nd class' },
    { label: '3rd class', value: '3rd class' },
    { label: '4th class', value: '4th class' },
    { label: '5th class', value: '5th class' },
    { label: '6th class', value: '6th class' },
    { label: '7th class', value: '7th class' },
    { label: '8th class', value: '8th class' },
    { label: '9th class', value: '9th class' },
    { label: '10th class', value: '10th class' },
    { label: '11th class', value: '11th class' },
    { label: '12th class', value: '12th class' },
    { label: 'Diploma', value: 'Diploma' },
    { label: 'UG', value: 'UG' },
    { label: 'PG', value: 'PG' },
    { label: 'PhD / Doctorate', value: 'PhD / Doctorate' },
    { label: 'Other', value: 'Other' },
];

const STATES = [
    { label: 'Andhra Pradesh', value: 'Andhra Pradesh' },
    { label: 'Arunachal Pradesh', value: 'Arunachal Pradesh' },
    { label: 'Assam', value: 'Assam' },
    { label: 'Bihar', value: 'Bihar' },
    { label: 'Chhattisgarh', value: 'Chhattisgarh' },
    { label: 'Goa', value: 'Goa' },
    { label: 'Gujarat', value: 'Gujarat' },
    { label: 'Haryana', value: 'Haryana' },
    { label: 'Himachal Pradesh', value: 'Himachal Pradesh' },
    { label: 'Jharkhand', value: 'Jharkhand' },
    { label: 'Karnataka', value: 'Karnataka' },
    { label: 'Kerala', value: 'Kerala' },
    { label: 'Madhya Pradesh', value: 'Madhya Pradesh' },
    { label: 'Maharashtra', value: 'Maharashtra' },
    { label: 'Manipur', value: 'Manipur' },
    { label: 'Meghalaya', value: 'Meghalaya' },
    { label: 'Mizoram', value: 'Mizoram' },
    { label: 'Nagaland', value: 'Nagaland' },
    { label: 'Odisha', value: 'Odisha' },
    { label: 'Punjab', value: 'Punjab' },
    { label: 'Rajasthan', value: 'Rajasthan' },
    { label: 'Sikkim', value: 'Sikkim' },
    { label: 'Tamil Nadu', value: 'Tamil Nadu' },
    { label: 'Telangana', value: 'Telangana' },
    { label: 'Tripura', value: 'Tripura' },
    { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
    { label: 'Uttarakhand', value: 'Uttarakhand' },
    { label: 'West Bengal', value: 'West Bengal' },
];
const PHONES = [
    { label: 'India', value: '+91' },
    { label: 'United States', value: '+1' },
    { label: 'United Kingdom', value: '+44' },
    { label: 'Australia', value: '+61' },
    { label: 'Germany', value: '+49' },
    { label: 'France', value: '+33' },
    { label: 'Singapore', value: '+65' },
    { label: 'United Arab Emirates', value: '+971' },
    { label: 'Nepal', value: '+977' },
    { label: 'Bangladesh', value: '+880' },
];

const styles = responsiveStyleWrapper({
    main: {
        justifyContent: 'flex-start',
        paddingHorizontal: 0,
        paddingVertical: 0,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    headerTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    headerTitle: {
        fontSize: 20,
        fontFamily: 'Lexend-Medium',
        color: '#252538',
    },
    headerTitleDark: {
        color: '#FFFFFF',
    },
    saveButtonText: {
        color: '#FF7F23',
        fontSize: 15,
        fontFamily: 'Lexend-Medium',
    },
    saveButtonTextDark: {
        color: '#FF9446',
    },
    dropdownIcon: {
        position: 'absolute',
        right: 12,
        top: 0,
        bottom: 0,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionButton: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    actionButtonText: {
        color: '#FF7F23',
        fontFamily: 'Arimo-Bold',
        fontSize: 14,
    },
    actionButtonTextDark: {
        color: '#FF9446',
    },
    scrollView: {
        flex: 1,
    },
    scrollViewContent: {
        paddingVertical: 16,
        paddingHorizontal: 22,
    },
    formWrapper: {
        flexDirection: 'column',
        gap: 10,
    },
    formContainer: {
        flexDirection: 'column',
        gap: 8,
    },
    formLabel: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#252538',
        lineHeight: 26,
    },
    formLabelDark: {
        color: '#FFFFFF',
    },
    formInputContainer: {
        position: 'relative',
        borderWidth: 1,
        height: 56,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 8,
        paddingHorizontal: 16,
        flexDirection: 'row',
    },
    formInputContainerDark: {
        backgroundColor: '#2F2F3F',
    },
    formInputBox: {
        width: width - 64,
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#595963',
    },
    formInputBoxDark: {
        color: '#F2F2F2',
    },
    formDropdownContainer: {
        width: 64,
        paddingHorizontal: 8,
        marginVertical: 6.5,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 16,
        borderRightWidth: 1,
        borderColor: 'rgba(255, 127, 35, 0.25)',
    },
    formDropdownText: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#595963',
    },
    formDropdownImage: {
        marginRight: 12,
    },
    formDropdownInputBox: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#595963',
        width: width - 125,
        paddingLeft: 16,
    },
    formDropdownInputContainer: {
        borderWidth: 1,
        height: 56,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 8,
        paddingHorizontal: 16,
        flexDirection: 'row',
        padding: 6.5,
    },
});

export const DropdownListModal = ({ visible, onClose, data, onSelect, selectedValue, headerText }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const handleSelect = (item) => {
        onSelect(item);
        onClose();
    };

    return (
        <Modal visible={visible} transparent animationType="fade">
            <TouchableOpacity
                style={dropdownStyles.overlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <View style={[dropdownStyles.dropdownBox, isDark && dropdownStyles?.dropdownBoxDark]}>
                    <View style={[dropdownStyles?.modalHeader, isDark && dropdownStyles?.modalHeaderDark]}>
                        {headerText ? <Text style={[dropdownStyles.modalHeaderText, isDark && dropdownStyles?.modalHeaderTextDark]}>{headerText}</Text> : null}
                        <TouchableOpacity onPress={onClose}>
                            {
                                isDark ? <Image style={dropdownStyles?.modalCloseIcon} source={require('../../../assets/icons/close_dark.png')} /> :
                                    <Image style={dropdownStyles?.modalCloseIcon} source={require('../../../assets/icons/close.png')} />
                            }
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={data}
                        keyExtractor={(item) => item.value.toString()}
                        renderItem={({ item }) => {
                            const isSelected = selectedValue === item.value;
                            return (
                                <TouchableOpacity
                                    style={dropdownStyles.item}
                                    onPress={() => handleSelect(item)}
                                >
                                    <View style={dropdownStyles.radioWrapper}>
                                        <View style={[dropdownStyles.radioOuter, isDark && dropdownStyles?.radioOuterDark]}>
                                            {isSelected && <View style={[dropdownStyles.radioInner, isDark && dropdownStyles.radioInnerDark]} />}
                                        </View>
                                        <Text style={[dropdownStyles.itemText, isDark && dropdownStyles.itemTextDark]}>{item.label}</Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        }}
                    />
                </View>
            </TouchableOpacity>
        </Modal>
    );
};

const dropdownStyles = responsiveStyleWrapper({
    modalHeader: {
        borderBottomWidth: 0.5,
        borderBottomColor: '#eee',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingRight: 16,
    },
    modalCloseIcon: {
        width: 24,
        height: 24,
        resizeMode: 'contain',
    },
    modalHeaderDark: {
        borderBottomColor: 'rgba(165, 165, 165, 0.5)',
    },
    modalHeaderText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        paddingHorizontal: 16,
        paddingBottom: 12,
        color: '#252538',
    },
    modalHeaderTextDark: {
        color: '#fff',
    },
    overlay: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    dropdownBox: {
        marginHorizontal: 16,
        backgroundColor: '#fff',
        borderRadius: 8,
        elevation: 5,
        paddingVertical: 10,
        maxHeight: 400,
    },
    dropdownBoxDark: {
        backgroundColor: '#2F2F3F',
    },
    item: {
        paddingVertical: 12,
        paddingHorizontal: 20,
    },
    itemText: {
        fontSize: 14,
        color: '#595963',
        fontFamily: 'Montserrat-Regular',
    },
    itemTextDark: {
        color: '#fff',
    },
    radioWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    radioOuter: {
        height: 18,
        width: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: '#555',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    radioOuterDark: {
        borderColor: 'rgba(165, 165, 165, 0.75)',
    },
    radioInner: {
        height: 10,
        width: 10,
        borderRadius: 5,
        backgroundColor: '#555',
    },
    radioInnerDark: {
        backgroundColor: '#f2f2f2',
    },
});
