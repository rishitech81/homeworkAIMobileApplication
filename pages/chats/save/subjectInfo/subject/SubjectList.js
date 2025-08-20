/* eslint-disable react-native/no-inline-styles */
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useRef, useEffect, useState, useCallback } from 'react';
import { Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../../../../redux/selector/theme/themeSelector';
import { subjectSelector } from '../../../../../redux/selector/subject/subjectSelector';
import { subjectActions } from '../../../../../redux/slice/subject/subjectSlice';
import { responsiveStyleWrapper } from '../../../../../components/responsive/responsiveStyleWrapper';
const { height: DEVICE_HEIGHT } = Dimensions.get('window');
export const SubjectList = ({ open, onClose, defaultValue = '', selectedValue = '' }) => {
    const bottomSheetRef = useRef(null);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredSubjects, setFilteredSubjects] = useState([]);
    const navigation = useNavigation();
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const dispatch = useDispatch();
    const subjectData = useSelector(subjectSelector);
    const [allSubjects, setAllSubjects] = useState([]);
    useEffect(() => {
        if (!bottomSheetRef.current) { return; }
        if (open) {
            bottomSheetRef.current.open();
        } else {
            bottomSheetRef.current.close();
        }
    }, [open]);
    useFocusEffect(useCallback(() => {
        if (open) {
            dispatch(subjectActions.getAllSubjects());
        }
    }, [dispatch, open]));
    useEffect(() => {
        if (subjectData?.data?.rows) {
            setAllSubjects(subjectData?.data?.rows);
            console.log(subjectData?.data?.rows);
            setSelectedSubject(selectedValue);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subjectData]);
    useEffect(() => {
        if (searchQuery.trim() === '') {
            setFilteredSubjects(allSubjects);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = allSubjects.filter(subject =>
                subject.subject?.toLowerCase().includes(query)
            );
            setFilteredSubjects(filtered);
        }
    }, [allSubjects, searchQuery]);
    return (
        <RBSheet
            ref={bottomSheetRef}
            closeOnDragDown
            closeOnPressMask
            dragOnContent={false}
            closeOnPressBack
            draggable
            onClose={() => {
                onClose(selectedSubject);
            }}
            customStyles={{
                container: {
                    borderTopLeftRadius: 16,
                    borderTopRightRadius: 16,
                    paddingHorizontal: 16,
                    height: 'auto',
                    backgroundColor: isDark ? '#2F2F3F' : '#fff',
                },
                draggableIcon: {
                    backgroundColor: '#D9D9D9',
                },
            }}
        >
            <View style={{ height: DEVICE_HEIGHT * 0.75 }}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={[styles.heading, isDark && styles.headingDark]}>Select Subject</Text>
                    <TouchableOpacity
                        onPress={() => navigation?.navigate('subjectAdd')}
                        style={styles.plusButton}>
                        <Image
                            source={
                                isDark
                                    ? require('../../../../../assets/icons/plus_add_button_dark.png')
                                    : require('../../../../../assets/icons/plus_add_button.png')
                            }
                            style={{ height: 18, width: 46 }}
                        />
                    </TouchableOpacity>
                </View>

                {/* Search */}
                <View style={styles.inputGroup}>
                    <TextInput
                        placeholder="Search here"
                        placeholderTextColor={isDark ? '#F2F2F2' : '#595963'}
                        style={[styles.textInput, isDark && styles.textInputDark]}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    <View style={styles.searchIcon}>
                        <Image
                            style={{ height: 14, width: 14 }}
                            source={
                                isDark
                                    ? require('../../../../../assets/icons/search_dark.png')
                                    : require('../../../../../assets/icons/search.png')
                            }
                        />
                    </View>
                </View>

                {/* List */}
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContainer}>
                    {filteredSubjects?.map((elem, index) => {
                        const isSelected = selectedSubject === elem?.subject;
                        return (
                            <TouchableOpacity
                                onPress={() => {
                                    onClose(elem?.subject);
                                    setSelectedSubject(elem?.subject);
                                }}
                                key={elem?.id || index}
                                style={[styles.subjectItem, { marginBottom: index === filteredSubjects.length - 1 ? 32 : 16 }]}
                            >
                                <Image
                                    style={{ height: 18, width: 18 }}
                                    source={
                                        isSelected
                                            ? isDark
                                                ? require('../../../../../assets/icons/check_radio_dark.png')
                                                : require('../../../../../assets/icons/check_radio.png')
                                            : isDark
                                                ? require('../../../../../assets/icons/uncheck_radio_dark.png')
                                                : require('../../../../../assets/icons/uncheck_radio.png')
                                    }
                                />
                                <Text style={[
                                    styles.subjectText,
                                    isSelected && styles.subjectTextSelected,
                                    isDark && (isSelected ? styles.subjectTextSelectedDark : styles.subjectTextDark),
                                ]}>
                                    {elem?.subject}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>
        </RBSheet>
    );
};

const styles = responsiveStyleWrapper({
    heading: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        textAlign: 'center',
        color: '#252538',
        paddingVertical: 8,
    },
    headingDark: {
        color: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    plusButton: {
        position: 'absolute',
        right: 0,
        top: -12,
    },
    inputGroup: {
        marginTop: 12,
        marginBottom: 16,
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
        paddingLeft: 42,
    },
    textInputDark: {
        color: '#fff',
    },
    searchIcon: {
        position: 'absolute',
        left: 16,
        top: 0,
        bottom: 0,
        alignItems: 'center',
        height: '100%',
        justifyContent: 'center',
    },
    scrollContainer: {
        // paddingBottom: 24,
    },
    subjectItem: {
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 14,
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 16,
        alignItems: 'center',
    },
    subjectText: {
        fontFamily: 'Lexend-Regular',
        fontSize: 14,
        color: '#252538',
        textTransform: 'capitalize',
    },
    subjectTextDark: {
        color: '#F2F2F2',
    },
    subjectTextSelected: {
        fontFamily: 'Lexend-Regular',
        fontSize: 14,
        color: '#595963',
        textTransform: 'capitalize',
    },
    subjectTextSelectedDark: {
        fontFamily: 'Lexend-Regular',
        fontSize: 14,
        color: '#FFFFFF',
    },
});
