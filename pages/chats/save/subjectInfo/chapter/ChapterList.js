/* eslint-disable react-native/no-inline-styles */
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useRef, useEffect, useState, useCallback } from 'react';
import {
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../../../../redux/selector/theme/themeSelector';
import { chapterSelector } from '../../../../../redux/selector/subject/chapter/chapterSelector';
import { chapterActions } from '../../../../../redux/slice/subject/chapter/chapterSlice';
import { responsiveStyleWrapper } from '../../../../../components/responsive/responsiveStyleWrapper';

const { height: DEVICE_HEIGHT } = Dimensions.get('window');

export const ChapterList = ({ open, onClose, defaultValue = '', selectedValue = '' }) => {
    const bottomSheetRef = useRef(null);
    const [selectedChapter, setSelectedChapter] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredChapters, setFilteredChapters] = useState([]);

    const navigation = useNavigation();
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const dispatch = useDispatch();
    const chapterData = useSelector(chapterSelector);
    const [allChapters, setAllChapters] = useState([]);
    const [selectedId, setSelectedId] = useState();

    useEffect(() => {
        if (!bottomSheetRef.current) {return;}
        if (open) {
            bottomSheetRef.current.open();
        } else {
            bottomSheetRef.current.close();
        }
    }, [open]);

    useFocusEffect(
        useCallback(() => {
            if (open && defaultValue) {
                dispatch(chapterActions.getAllChapters({ subject: defaultValue }));
            }
        }, [dispatch, open, defaultValue])
    );

    useEffect(() => {
        if (chapterData?.data?.rows) {
            const rows = chapterData.data.rows;
            setAllChapters(rows);

            // Pre-select the chapter if selectedValue is passed
            if (selectedValue) {
                const selected = rows.find(e => e?.chapterName === selectedValue);
                if (selected) {
                    setSelectedChapter(selected.chapterName);
                    setSelectedId(selected.id);
                }
            }
        }
    }, [chapterData, selectedValue]);

    useEffect(() => {
        if (searchQuery.trim() === '') {
            setFilteredChapters(allChapters);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = allChapters.filter(chapter =>
                chapter?.chapterName?.toLowerCase().includes(query)
            );
            setFilteredChapters(filtered);
        }
    }, [allChapters, searchQuery]);

    return (
        <RBSheet
            ref={bottomSheetRef}
            closeOnDragDown
            closeOnPressMask
            dragOnContent={false}
            closeOnPressBack
            onClose={() => {
                onClose(selectedChapter, selectedId);
            }}
            draggable
            customStyles={{
                container: {
                    borderTopLeftRadius: 16,
                    borderTopRightRadius: 16,
                    paddingHorizontal: 16,
                    height: 'auto',
                    backgroundColor: isDark ? '#2F2F3F' : '#fff',
                },
                draggableIcon: {
                    backgroundColor: isDark ? '#D9D9D9' : '#ccc',
                },
            }}
        >
            <View style={{ height: DEVICE_HEIGHT * 0.75 }}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={[styles.heading, isDark && styles.headingDark]}>Select Chapter</Text>
                    <TouchableOpacity
                        onPress={() => navigation?.navigate('chapterAdd')}
                        style={styles.plusButton}
                    >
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
                <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                    {filteredChapters?.map((elem, index) => {
                        const isSelected = selectedChapter === elem?.chapterName;
                        return (
                            <TouchableOpacity
                                onPress={() => {
                                    setSelectedId(elem?.id);
                                    setSelectedChapter(elem?.chapterName);
                                    onClose(elem?.chapterName, elem?.id);
                                }}
                                key={elem?.id || index}
                                style={[
                                    styles.subjectItem,
                                    { marginBottom: index === filteredChapters.length - 1 ? 32 : 16 },
                                ]}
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
                                    {elem?.chapterName}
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
    scrollContainer: {},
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
        // textTransform: 'capitalize',
    },
    subjectTextDark: {
        color: '#F2F2F2',
    },
    subjectTextSelected: {
        fontFamily: 'Lexend-Regular',
        fontSize: 14,
        color: '#595963',
        // textTransform: 'capitalize',
    },
    subjectTextSelectedDark: {
        fontFamily: 'Lexend-Regular',
        fontSize: 14,
        color: '#FFFFFF',
    },
});
