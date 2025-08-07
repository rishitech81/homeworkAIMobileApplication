/* eslint-disable react-native/no-inline-styles */
import { useDispatch, useSelector } from 'react-redux';
import { MainWrapper } from '../../../../components/mainWrapper/MainWrapper';
import { themeSelector } from '../../../../redux/selector/theme/themeSelector';
import { Image, ImageBackground, Modal, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { BackButton } from '../../../../components/button/BackButton';
import { CustomInput } from '../../../../components/input/Input';
import { Controller, useForm } from 'react-hook-form';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChapterList } from '../../../chats/save/subjectInfo/chapter/ChapterList';
import { noteSelector } from '../../../../redux/selector/subject/chapter/notes/noteSelector';
import { noteActions } from '../../../../redux/slice/subject/chapter/notes/noteSlice';
import { bookmarkActions } from '../../../../redux/slice/subject/chapter/notes/bookmarkSlice';
import { bookmarkSelector } from '../../../../redux/selector/subject/chapter/notes/bookmarkSelector';
import { useFocusEffect } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import DateTimePicker, { useDefaultStyles } from 'react-native-ui-datepicker';
import RBSheet from 'react-native-raw-bottom-sheet';
import { responsiveStyleWrapper } from '../../../../components/responsive/responsiveStyleWrapper';

export const LibraryNotes = ({ navigation, route }) => {
    const data = route?.params;
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const { control, watch, formState: { errors } } = useForm({
        defaultValues: {
            chapterName: '',
        },
    });
    const [isChapter, setIsChapter] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const watchChapter = watch('chapterName');
    const dispatch = useDispatch();
    const noteData = useSelector(noteSelector);
    const bookmarkData = useSelector(bookmarkSelector);
    const [allNotes, setAllNotes] = useState([]);
    const [visible, setVisible] = useState(false);
    const [selectedNotes, setSelectedNotes] = useState([]);
    const [isDeleteEnabled, setDeleteEnabled] = useState(false);
    const defaultStyles = useDefaultStyles();
    const dateRef = useRef(null);
    const [selected, setSelected] = useState({
        startDate: null,
        endDate: null,
    });
    useFocusEffect(
        useCallback(() => {
            dispatch(noteActions.getAll({ 'subject': data?.data?.subject?.toLowerCase(), 'chapterName': watchChapter ? watchChapter?.toLowerCase() : data?.data?.chapterName?.toLowerCase(), 'search': searchQuery }));
            return () => {
                dispatch(noteActions.reset());
                dispatch(bookmarkActions.reset());
            };
        }, [data?.data?.chapterName, data?.data?.subject, dispatch, watchChapter, searchQuery])
    );
    useEffect(() => {
        if (bookmarkData?.data?.message) {
            if (bookmarkData?.data?.status) {
                Toast.show({
                    position: 'bottom',
                    type: 'success',
                    text1: bookmarkData?.data?.message,
                    visibilityTime: 2000,
                    onHide: () => {
                        dispatch(noteActions.getAll({ 'subject': data?.data?.subject?.toLowerCase(), 'chapterName': watchChapter ? watchChapter?.toLowerCase() : data?.data?.chapterName?.toLowerCase(), 'search': searchQuery }));
                    },
                });
            } else {
                Toast.show({
                    position: 'bottom',
                    type: 'error',
                    text1: bookmarkData?.data?.message,
                    visibilityTime: 2000,
                    onHide: () => {
                        dispatch(noteActions.getAll({ 'subject': data?.data?.subject?.toLowerCase(), 'chapterName': watchChapter ? watchChapter?.toLowerCase() : data?.data?.chapterName?.toLowerCase(), 'search': searchQuery }));
                    },
                });
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [bookmarkData]);
    useEffect(() => {
        if (noteData?.data?.rows) {
            const formattedSubjects = noteData?.data?.rows?.map(e => {
                const combinedMessages = (e?.chatData || [])
                    .map(item => item.message)
                    .join(' ')
                    .slice(0, 100);
                const formattedDate = new Date(e?.createdAt).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                });
                return {
                    ...e,
                    subject: e?.subjectData?.subject?.charAt(0).toUpperCase() + e?.subjectData?.subject?.slice(1).toLowerCase(),
                    chapterName: e?.subjectData?.chapterName?.charAt(0).toUpperCase() + e?.subjectData?.chapterName?.slice(1).toLowerCase(),
                    message: combinedMessages,
                    date: formattedDate,
                    notes: e?.notes,
                };
            }) || [];
            setAllNotes(formattedSubjects);
        }
    }, [noteData]);
    const toggleSelectAll = () => {
        if (selectedNotes.length === allNotes?.length) {
            setSelectedNotes([]);
        } else {
            const allIndexes = allNotes?.map((elem) => elem?.id) || [];
            setSelectedNotes(allIndexes);
        }
    };
    const onSelectNote = (index) => {
        setSelectedNotes((prev) =>
            prev.includes(index)
                ? prev.filter((i) => i !== index)
                : [...prev, index]
        );
    };
    const onBookmark = (id, value) => {
        dispatch(bookmarkActions.bookmark({ 'id': id, 'bookMark': value }));
    };
    const onAllBookmark = () => {
        allNotes?.forEach(e => {
            dispatch(bookmarkActions.bookmark({ 'id': e?.id, 'bookMark': !allBookmarked }));
        });
    };
    const onDelete = () => {
        dispatch(bookmarkActions.delete({ 'ids': selectedNotes }));
    };
    const formatDateLocal = (dateObj) => {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };
    const onDateBasedFilter = () => {
        if (selected?.startDate && selected?.endDate) {
            const startDate = new Date(selected?.startDate);
            const endDate = new Date(selected?.endDate);
            onCloseSheet();
            dispatch(noteActions.getAll({ 'subject': data?.data?.subject?.toLowerCase(), 'chapterName': watchChapter ? watchChapter?.toLowerCase() : data?.data?.chapterName?.toLowerCase(), 'search': searchQuery, 'startDate': formatDateLocal(startDate), 'endDate': formatDateLocal(endDate) }));
        }
    };
    const onOpenSheet = () => {
        if (dateRef.current) {
            dateRef.current.open();
        }
    };
    const onCloseSheet = () => {
        dateRef.current?.close();
    };
    const allBookmarked = allNotes?.filter(e => e?.isBookMark !== 1)?.length > 0 ? false : true;
    const allSelected = allNotes?.length > 0 && selectedNotes?.length === allNotes?.length;
    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.headerContainer}>
                <View style={styles.rightContainer}>
                    <BackButton />
                    <Text style={[styles.subjectName, isDark && styles.subjectNameDark]}>
                        {data?.data?.chapterName}
                    </Text>
                </View>
                <View style={[styles.rightContainer]}>
                    <TouchableOpacity>
                        <Image style={styles.scanImage} source={require('../../../../assets/icons/scan_circle.png')} />
                    </TouchableOpacity>
                    <TopRightMenu onPress={() => {
                        setVisible(false);
                        setDeleteEnabled(true);
                    }} visible={visible} closeMenu={() => { setVisible(false); }} toggleMenu={() => { setVisible(!visible); }}>
                        <TouchableOpacity style={styles?.threeDotsBtn} onPress={() => { setVisible(!visible); }}>
                            <Image
                                style={styles.menuImage}
                                source={isDark ? require('../../../../assets/icons/three_dots_dark.png') : require('../../../../assets/icons/three_dots.png')}
                            />
                        </TouchableOpacity>
                    </TopRightMenu>
                </View>
            </View>

            <View style={styles.inputGroup}>
                <Controller
                    control={control}
                    name="chapterName"
                    render={({ field: { value, onChange } }) => (
                        <TouchableOpacity onPress={() => setIsChapter(true)} style={styles.selectBox}>
                            <CustomInput
                                placeholder="Select"
                                readOnly
                                value={value ? value : data?.data?.chapterName}
                                error={errors?.chapterName?.message || ''}
                                boxStyle={[styles.chapterInputBox, isDark && { borderColor: 'rgba(255, 127, 35, 0.25)' }]}
                                inputStyle={styles.chapterInput}
                            />
                            <View style={[styles.selectBoxIcon, { right: errors?.chapterName?.message ? 42 : 16 }]}>
                                <Image
                                    source={isDark
                                        ? require('../../../../assets/icons/chevron_down_circle_dark.png')
                                        : require('../../../../assets/icons/chevron_down_circle.png')
                                    }
                                    style={styles.icon}
                                />
                            </View>
                            <ChapterList
                                open={isChapter}
                                onClose={(name) => {
                                    onChange(name?.charAt(0).toUpperCase() + name?.slice(1).toLowerCase());
                                    setIsChapter(false);
                                }}
                                defaultValue={data?.data?.subject?.toLowerCase()}
                                selectedValue={watchChapter || data?.data?.chapterName?.toLowerCase()}
                            />
                        </TouchableOpacity>
                    )}
                />
            </View>

            <View style={styles.notesHeader}>
                <Text style={[styles.notesTitle, isDark && styles.notesTitleDark]}>Notes</Text>
                <View style={styles.notesActions}>
                    {!isDeleteEnabled &&
                        <TouchableOpacity onPress={() => navigation?.navigate('chapterAdd')}>
                            <Image
                                source={isDark
                                    ? require('../../../../assets/icons/plus_add_button_dark.png')
                                    : require('../../../../assets/icons/plus_add_button.png')}
                                style={styles.addIcon}
                            />
                        </TouchableOpacity>}
                    <TouchableOpacity onPress={onOpenSheet} style={styles.filterButton}>
                        <Text style={styles.filterText}>Filter</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.searchContainer}>
                <View style={styles.searchBox}>
                    <TextInput
                        placeholder="Search here"
                        placeholderTextColor={isDark ? 'rgba(89, 89, 99, 1)' : '#595963'}
                        style={[styles.textInput, isDark && styles.textInputDark]}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    <View style={styles.searchIcon}>
                        <Image
                            source={isDark
                                ? require('../../../../assets/icons/search_library_dark.png')
                                : require('../../../../assets/icons/search.png')}
                            style={styles.searchIconImage}
                        />
                    </View>
                </View>
                <TouchableOpacity onPress={onAllBookmark} style={styles.bookmarkButton}>
                    <Image
                        source={
                            allBookmarked ?
                                isDark ?
                                    require('../../../../assets/icons/bookmark_fill_dark.png') :
                                    require('../../../../assets/icons/bookmark_fill.png') :
                                isDark ?
                                    require('../../../../assets/icons/bookmark_empty_dark.png') :
                                    require('../../../../assets/icons/bookmark_empty.png')
                        }
                        style={styles.bookmarkIcon}
                    />
                </TouchableOpacity>
            </View>
            {isDeleteEnabled ?
                <View style={styles?.deleteContainer}>
                    <TouchableOpacity onPress={toggleSelectAll} style={styles?.selectAllButton}>
                        <View style={[
                            styles.checkbox,
                            allSelected && styles.checkboxSelected,
                            !allSelected && isDark && styles.checkboxDark,
                            !allSelected && !isDark && styles.checkboxLight,
                        ]}>
                            {allSelected && (
                                <Image
                                    source={require('../../../../assets/icons/check.png')}
                                    style={styles.checkIcon}
                                />
                            )}
                        </View>
                        <Text style={[
                            styles.selectAllText,
                            isDark && styles.selectAllTextDark,
                        ]}>
                            Select All
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={onDelete}
                        style={styles.deleteButton}
                    >
                        <Text style={styles.deleteText}>Delete</Text>
                        <Image
                            source={require('../../../../assets/icons/trash.png')}
                            style={styles.deleteIcon}
                        />
                    </TouchableOpacity>
                </View> : null}
            <ScrollView>
                {allNotes?.map((elem, index) => {
                    return (
                        <View style={styles?.allNotesContainer} key={index}>
                            {isDeleteEnabled ? <TouchableOpacity onPress={() => onSelectNote(elem?.id)} style={{ width: 20, height: 20, justifyContent: 'center', alignItems: 'center', backgroundColor: selectedNotes?.includes(elem?.id) ? '#FF7F23' : isDark ? '#2F2F3F' : '#F2F2F2', borderRadius: 3 }}>
                                {selectedNotes?.includes(elem?.id) ? <Image source={require('../../../../assets/icons/check.png')} /> : null}
                            </TouchableOpacity> : null}
                            <TouchableOpacity onPress={() => navigation?.navigate('libraryNoteDetails', { 'data': elem })} key={index} style={[styles.noteCard, isDark && styles?.noteCarDark]}>
                                <Text style={[styles.noteTime, isDark && styles.noteTimeDark]}>{elem?.date}</Text>
                                <Text style={[styles.noteTitle, isDark && styles.noteTitleDark]} numberOfLines={1} ellipsizeMode="tail">
                                    {elem?.notes}
                                </Text>
                                <Text style={[styles.noteDescription, isDark && styles.noteTitleDark]} numberOfLines={1} ellipsizeMode="tail">
                                    {elem?.message}
                                </Text>
                                <TouchableOpacity onPress={() => {
                                    onBookmark(elem?.id, elem?.isBookMark ? false : true);
                                }} style={styles.bookmarkToggle}>
                                    <Image
                                        source={elem?.isBookMark
                                            ? isDark ? require('../../../../assets/icons/bookmark_fill_dark.png') : require('../../../../assets/icons/bookmark_fill.png')
                                            : isDark ? require('../../../../assets/icons/bookmark_empty_dark.png') : require('../../../../assets/icons/bookmark_empty.png')}
                                        style={styles.bookmarkIconSmall}
                                    />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        </View>
                    );
                })}
            </ScrollView>
            <RBSheet
                ref={dateRef}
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
            >
                <View style={styles?.dateContainer}>
                    <Text style={styles?.selectDateText}>Select Dates</Text>
                    <DateTimePicker
                        mode="range"
                        startDate={selected?.startDate}
                        endDate={selected?.endDate}
                        onChange={({ startDate, endDate }) => {
                            console.log(`startDate : ${startDate}`);
                            console.log(`endDate : ${endDate}`);
                            setSelected({ startDate, endDate });
                        }}
                        styles={defaultStyles}
                    />
                    <TouchableOpacity onPress={onDateBasedFilter} style={styles?.applyBtn}>
                        <Text style={styles?.applyBtnText}>Apply</Text>
                    </TouchableOpacity>
                </View>
            </RBSheet>
        </MainWrapper>
    );
};

const styles = responsiveStyleWrapper({
    applyBtnText: { fontFamily: 'Lexend-Regular', color: '#fff', textAlign: 'center' },
    applyBtn: { width: '100%', backgroundColor: '#2F2F3F', padding: 16, borderRadius: 8 },
    dateContainer: { padding: 12, paddingTop: 0 },
    selectDateText: { fontFamily: 'Lexend-Medium', marginBottom: 12, fontSize: 16 },
    allNotesContainer: { flexDirection: 'row', gap: 12 },
    deleteButton: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
    },
    deleteText: {
        fontFamily: 'Arimo-Bold',
        fontSize: 14,
        color: '#FF0404',
    },
    deleteIcon: {
        height: 14,
        width: 13,
        resizeMode: 'contain',
    },
    selectAllText: {
        fontFamily: 'Lexend-Regular',
        fontSize: 14,
        color: '#000000',
    },
    selectAllTextDark: {
        color: '#FFFFFF',
    },
    deleteContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    selectAllButton: { flexDirection: 'row', gap: 12, alignItems: 'center' },
    checkbox: {
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 3,
    },
    checkboxSelected: {
        backgroundColor: '#FF7F23',
    },
    checkboxDark: {
        backgroundColor: '#2F2F3F',
    },
    checkboxLight: {
        backgroundColor: '#F2F2F2',
    },
    threeDotsBtn: { height: 41, justifyContent: 'center' },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 20,
        width: '90%',
        maxHeight: '80%',
    },
    main: {
        flex: 1,
        paddingHorizontal: 16,
        gap: 16,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    rightContainer: {
        flexDirection: 'row',
        gap: 16,
        alignItems: 'center',
    },
    subjectName: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        color: '#252538',
    },
    subjectNameDark: {
        color: '#fff',
    },
    scanImage: {
        width: 33,
        height: 33,
        resizeMode: 'contain',
    },
    menuImage: {
        width: 21,
        height: 5,
        resizeMode: 'contain',
    },
    inputGroup: {
        flexDirection: 'column',
        gap: 8,
    },
    selectBox: {
        position: 'relative',
    },
    selectBoxIcon: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        height: 46,
        justifyContent: 'center',
        alignItems: 'center',
    },
    chapterInputBox: {
        borderRadius: 14,
        height: 46,
    },
    chapterInput: {
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
    },
    icon: {
        height: 21,
        width: 21,
        resizeMode: 'contain',
    },
    notesHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    notesTitle: {
        fontFamily: 'Lexend-Medium',
        fontSize: 15,
        color: '#252538',
    },
    notesTitleDark: {
        color: '#fff',
    },
    notesActions: {
        flexDirection: 'row',
        gap: 16,
        alignItems: 'center',
    },
    addIcon: {
        height: 18,
        width: 46,
    },
    filterButton: {
        backgroundColor: '#252538',
        height: 36,
        paddingHorizontal: 24,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    filterText: {
        fontFamily: 'Lexend-SemiBold',
        fontSize: 13,
        color: '#fff',
    },
    searchContainer: {
        flexDirection: 'row',
        gap: 16,
    },
    searchBox: {
        flex: 1,
        position: 'relative',
    },
    textInput: {
        verticalAlign: 'bottom',
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 8,
        paddingLeft: 36,
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#595963',
    },
    textInputDark: {
        color: '#fff',
    },
    searchIcon: {
        position: 'absolute',
        left: 12,
        top: 0,
        bottom: 0,
        justifyContent: 'center',
    },
    searchIconImage: {
        height: 14,
        width: 14,
    },
    bookmarkButton: {
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        width: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bookmarkIcon: {
        height: 18,
        width: 16,
        resizeMode: 'contain',
    },
    noteCard: {
        backgroundColor: 'rgba(245, 245, 245, 0.5)',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        position: 'relative',
        flex: 1,
    },
    noteCarDark: {
        backgroundColor: '#2F2F3F',
    },
    noteTime: {
        fontFamily: 'Lexend-Light',
        fontSize: 12,
        color: '#595963',
        marginBottom: 4,
    },
    noteTimeDark: {
        color: '#F2F2F2',
    },
    noteTitle: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#252538',
    },
    noteTitleDark: {
        color: '#fff',
    },
    noteDescription: {
        fontFamily: 'Montserrat-Regular',
        fontSize: 14,
        color: '#252538',
    },
    bookmarkToggle: {
        position: 'absolute',
        top: 12,
        right: 12,
    },
    bookmarkIconSmall: {
        width: 12,
        height: 14,
        resizeMode: 'contain',
    },
});

const TopRightMenu = ({ children, visible, closeMenu, onPress }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';

    return (
        <View style={stylesDropdown.wrapper}>
            {children}
            {visible && (
                <Modal transparent animationType="fade" visible={visible}>
                    <TouchableWithoutFeedback onPress={closeMenu}>
                        <View style={stylesDropdown.overlay}>
                            <TouchableWithoutFeedback onPress={onPress}>
                                <View style={stylesDropdown.menuWrapper}>
                                    <ImageBackground
                                        source={isDark ? require('../../../../assets/icons/delete_notes.png') : require('../../../../assets/icons/delete_notes.png')}
                                        style={stylesDropdown.dropdown}
                                    />
                                </View>
                            </TouchableWithoutFeedback>
                        </View>
                    </TouchableWithoutFeedback>
                </Modal>
            )}
        </View>
    );
};

const stylesDropdown = responsiveStyleWrapper({
    wrapper: {
        // position: 'absolute',
        // top: 0,
        // right: 0,
        // zIndex: 999,
    },
    iconButton: {
        padding: 8,
    },
    overlay: {
        flex: 1,
    },
    menuWrapper: {
        position: 'absolute',
        top: 48,
        right: 0,
    },
    dropdown: {
        width: 148,
        height: 47,
        justifyContent: 'center',
        paddingTop: 6,
        paddingHorizontal: 16,
        borderRadius: 18,
    },
    menuItem: {
        paddingHorizontal: 6,
        // backgroundColor:'blue',
    },
    menuText: {
        fontSize: 14,
        color: '#1C1D52',
        fontFamily: 'Arimo-Bold',
    },
    menuTextDark: {
        color: '#FFFFFF',
    },
    divider: {
        height: 1,
        backgroundColor: '#F2F2F2',
        marginVertical: 6,
    },
    dividerDark: {
        backgroundColor: 'rgba(165, 165, 165, 0.25)',
    },
});

export default TopRightMenu;

