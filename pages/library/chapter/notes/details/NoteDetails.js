/* eslint-disable react-native/no-inline-styles */
import { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    ScrollView,
    Dimensions,
    Modal,
    TouchableWithoutFeedback,
    ImageBackground,
    TextInput,
} from 'react-native';
import { BackButton } from '../../../../../components/button/BackButton';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../../../../redux/selector/theme/themeSelector';
import { MainWrapper } from '../../../../../components/mainWrapper/MainWrapper';
import Markdown from 'react-native-markdown-display';
import ImageView from 'react-native-image-viewing';
import { noteSelector } from '../../../../../redux/selector/subject/chapter/notes/noteSelector';
import { noteActions } from '../../../../../redux/slice/subject/chapter/notes/noteSlice';
import { useForm, Controller } from 'react-hook-form';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { responsiveStyleWrapper } from '../../../../../components/responsive/responsiveStyleWrapper';
import { bookmarkActions } from '../../../../../redux/slice/subject/chapter/notes/bookmarkSlice';
import { bookmarkSelector } from '../../../../../redux/selector/subject/chapter/notes/bookmarkSelector';

const screenWidth = Dimensions.get('window').width;

export const NoteDetails = ({ route }) => {
    const { data } = route?.params;
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const dispatch = useDispatch();
    const noteData = useSelector(noteSelector);

    const [imageSizes, setImageSizes] = useState({});
    const [selectedImg, setSelectedImg] = useState('');
    const [visible, setVisible] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const navigation = useNavigation();

    const { control, handleSubmit } = useForm({
        defaultValues: {
            notes: data?.notes || '',
        },
    });

    useEffect(() => {
        console.log(data?.chatData);
        const unprocessed = data?.chatData?.filter((_, index) => !imageSizes[index]);
        unprocessed?.forEach((elem, index) => {
            if (elem?.img) {
                Image.getSize(
                    elem.img,
                    (width, height) => {
                        const maxWidth = screenWidth - 56;
                        const scaleFactor = maxWidth / width;
                        const imageHeight = height * scaleFactor;
                        setImageSizes(prev => ({
                            ...prev,
                            [index]: {
                                width: maxWidth,
                                height: imageHeight,
                            },
                        }));
                    },
                    error => console.warn('Image size error:', error)
                );
            }
        });
    }, [data?.chatData, imageSizes]);

    const onSave = handleSubmit((formData) => {
        dispatch(noteActions.update({ notes: formData.notes, id: data?.id }));
        setIsEditing(false);
    });
    useEffect(() => {
        if (noteData?.data?.message && !noteData?.data?.rows) {
            Toast.show({
                position: 'bottom',
                type: noteData?.data?.status ? 'success' : 'error',
                text1: noteData?.data?.message,
                visibilityTime: 2000,
                onHide: () => noteData?.data?.status && navigation?.goBack(),
            });
        }
    }, [navigation, noteData]);

    const openImage = (img) => setSelectedImg(img);
    const closeImage = () => setSelectedImg('');
    function checkInputType(input) {
        // Regex to check if input is an image URL
        const imageRegex = /(https?:\/\/[^\s]+?\.(png|jpg|jpeg|gif|webp)(\?[^\s]*)?)$/i;

        if (imageRegex.test(input.trim())) {
            return 'image';
        } else {
            return 'text';
        }
    }

    return (
        <MainWrapper style={styles.main} isDark={isDark}>
            <View style={styles.headerContainer}>
                <View style={styles.rightContainer}>
                    <BackButton />
                    {isEditing && (
                        <Text style={[styles.subjectName, isDark && styles.subjectNameDark]}>
                            Edit Note
                        </Text>
                    )}
                </View>
                <View style={styles.rightContainer}>
                    {isEditing ? (
                        <TouchableOpacity onPress={onSave}>
                            <Text style={styles?.editingSaveBtnText}>
                                Save
                            </Text>
                        </TouchableOpacity>
                    ) : (
                        <TopRightMenu
                            onEdit={() => setIsEditing(true)}
                            visible={visible}
                            closeMenu={() => setVisible(false)}
                            toggleMenu={() => setVisible(!visible)}
                            id={data?.id}
                        >
                            <TouchableOpacity
                                onPress={() => setVisible(true)}
                                style={styles?.topRightMenuBtn}
                            >
                                <Image
                                    style={styles.menuImage}
                                    source={
                                        isDark
                                            ? require('../../../../../assets/icons/three_dots_dark.png')
                                            : require('../../../../../assets/icons/three_dots.png')
                                    }
                                />
                            </TouchableOpacity>
                        </TopRightMenu>
                    )}
                </View>
            </View>

            {isEditing ? (
                <View>
                    <Text style={[styles.noteTitle, isDark && styles.noteTitleDark]}>Title</Text>
                    <Controller
                        name="notes"
                        control={control}
                        render={({ field: { onChange, value } }) => (
                            <TextInput
                                multiline
                                numberOfLines={4}
                                value={value}
                                onChangeText={onChange}
                                style={[
                                    styles.titleEditInput,
                                    isDark && styles.titleEditInputDark,
                                ]}
                            />
                        )}
                    />
                </View>
            ) : (
                <View style={[styles.noteMetaContainer, isDark && styles.noteMetaContainerDark]}>
                    <Text style={[styles.noteDate, isDark && styles.noteDateDark]}>{data?.date}</Text>
                    <Text style={[styles.noteTitle, isDark && styles.noteTitleDark]}>{data?.notes}</Text>
                </View>
            )}

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[styles.scrollContent, isDark && styles.scrollContentDark]}
            >
                {data?.chatData?.map((elem, index) => (
                    <View key={index}>
                        <Text style={[styles.chatLabel, isDark && styles.chatLabelDark]}>
                            {elem?.type === 'ai' ? 'Assistant:' : 'You:'}
                        </Text>
                        {elem?.message && (
                            <Markdown
                                style={{
                                    body: [
                                        styles.messageText,
                                        isDark && styles.aiMessageTextDark,
                                    ],
                                    ...(isDark ? markdownStylesDark : markdownStyles),
                                }}
                            >
                                {elem?.message}
                            </Markdown>
                        )}
                        {elem?.img && imageSizes[index] && (
                            <TouchableOpacity onPress={() => openImage(elem?.img)} style={styles.imageWrapper}>
                                <Image
                                    source={{ uri: elem?.img }}
                                    style={{
                                        width: imageSizes[index].width,
                                        height: imageSizes[index].height,
                                        resizeMode: 'contain',
                                        borderRadius: 8,
                                    }}
                                />
                            </TouchableOpacity>
                        )}
                        {
                            elem?.answerImage &&
                            <View style={{marginTop:12,marginBottom:6}}>
                                <TouchableOpacity onPress={() => openImage(elem?.answerImage)} style={styles.imageWrapper}>
                                {elem?.answerImage && (
                                    <Image
                                        source={{ uri: elem?.answerImage }}
                                        style={{
                                            width: Dimensions.get('window').width * 0.7,    // 70% of screen width
                                            height: Dimensions.get('window').width * 0.7,   // keep it square (adjust as needed)
                                            borderRadius: 12,
                                        }}
                                        resizeMode="contain"  // or "cover" depending on your need
                                    />
                                )}
                                </TouchableOpacity>
                            </View>
                        }
                    </View>
                ))}
            </ScrollView>

            <ImageView
                images={[{ uri: selectedImg }]}
                imageIndex={0}
                visible={!!selectedImg}
                onRequestClose={closeImage}
            />
        </MainWrapper>
    );
};

export const markdownStyles = responsiveStyleWrapper({
    heading1: {
        fontSize: 24,
        fontFamily: 'Lexend-SemiBold',
        marginBottom: 12,
        color: '#312F34',
    },
    heading2: {
        fontSize: 20,
        fontFamily: 'Lexend-Medium',
        marginBottom: 12,
        color: '#312F34',
    },
    heading3: {
        fontSize: 16,
        fontFamily: 'Lexend-SemiBold',
        marginBottom: 12,
        color: '#312F34',
    },
    text: {
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
        lineHeight: 20,
    },
    strong: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#312F34',
    },
    em: {
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
    },
    blockquote: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#f0f0f0',
        borderLeftWidth: 4,
        borderLeftColor: '#ccc',
        marginVertical: 8,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
        fontSize: 14,
    },
    code_inline: {
        backgroundColor: '#eee',
        padding: 4,
        borderRadius: 4,
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
    },
    link: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    list_item: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    hr: {
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        marginBottom: 12,
        fontFamily: 'Lexend-Light',
    },
    heading4: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    heading5: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    heading6: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    code_block: {
        fontFamily: 'Lexend-Light',
        backgroundColor: '#FEDFC2',
        padding: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#C4C4C4',
        color: '#312F34',
        fontSize: 14,
    },
    fence: {
        fontFamily: 'Lexend-Light',
        backgroundColor: '#FEDFC2',
        padding: 8,
        borderRadius: 4,
        fontSize: 14,
        marginBottom: 12,
        color: '#312F34',
    },
    bullet_list: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    ordered_list: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    th: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        padding: 8,
    },
    td: {
        color: '#312F34',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        padding: 8,
    },
});
export const markdownStylesDark = responsiveStyleWrapper({
    heading1: {
        fontSize: 24,
        fontFamily: 'Lexend-SemiBold',
        marginBottom: 12,
        color: '#f2f2f2',
    },
    heading2: {
        fontSize: 20,
        fontFamily: 'Lexend-Medium',
        marginBottom: 12,
        color: '#f2f2f2',
    },
    heading3: {
        fontSize: 16,
        fontFamily: 'Lexend-SemiBold',
        marginBottom: 12,
        color: '#f2f2f2',
    },
    text: {
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#f2f2f2',
        lineHeight: 20,
    },
    strong: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#f2f2f2',
    },
    em: {
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#f2f2f2',
    },
    blockquote: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#f0f0f0',
        borderLeftWidth: 4,
        borderLeftColor: '#ccc',
        marginVertical: 8,
        fontFamily: 'Lexend-Light',
        color: '#F2F2F2',
        fontSize: 14,
    },
    code_inline: {
        backgroundColor: '#eee',
        padding: 4,
        borderRadius: 4,
        fontSize: 14,
        fontFamily: 'Lexend-Light',
        color: '#312F34',
    },
    link: {
        color: '#f2f2f2',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    list_item: {
        color: '#f2f2f2',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    hr: {
        borderBottomWidth: 1,
        borderBottomColor: '#F2F2F2',
        marginBottom: 12,
        fontFamily: 'Lexend-Light',
    },
    heading4: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#f2f2f2',
    },
    heading5: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#f2f2f2',
    },
    heading6: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#f2f2f2',
    },
    code_block: {
        fontFamily: 'Lexend-Light',
        backgroundColor: '#2F2F3F',
        padding: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        color: '#312F34',
        fontSize: 14,
    },
    fence: {
        fontFamily: 'Lexend-Light',
        backgroundColor: '#2F2F3F',
        padding: 8,
        borderRadius: 4,
        fontSize: 14,
        marginBottom: 12,
        color: '#F2F2F2',
    },
    bullet_list: {
        color: '#f2f2f2',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    ordered_list: {
        color: '#f2f2f2',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
    },
    th: {
        color: '#f2f2f2',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        padding: 8,
    },
    td: {
        color: '#f2f2f2',
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        padding: 8,
    },
});

const styles = responsiveStyleWrapper({
    trashImg: { height: 12, width: 12, resizeMode: 'contain' },
    editPencilImg: { height: 12, width: 12, resizeMode: 'contain' },
    topRightMenuBtn: { height: 41, justifyContent: 'center' },
    editingSaveBtnText: { color: '#FF7F23', fontFamily: 'Lexend-Medium', fontSize: 15 },
    messageText: {
        fontFamily: 'Lexend-Light',
        fontSize: 14,
        fontWeight: '300',
        color: '#292929',
    },
    aiMessageTextDark: {
        color: '#fff',
    },
    main: {
        flex: 1,
        paddingHorizontal: 16,
        gap: 16,
        justifyContent: 'flex-start',
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    rightContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    menuImage: {
        width: 24,
        height: 24,
        resizeMode: 'contain',
    },
    noteMetaContainer: {
        backgroundColor: '#FFF7F1',
        padding: 12,
        borderRadius: 9,
    },
    noteMetaContainerDark: {
        backgroundColor: '#322426',
    },
    noteDate: {
        fontFamily: 'Lexend-Light',
        fontSize: 12,
        color: '#595963',
    },
    noteDateDark: {
        color: '#F2F2F2',
    },
    noteTitle: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#252538',
        marginTop: 4,
    },
    noteTitleDark: {
        color: '#FFFFFF',
    },
    titleEditInput: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        marginTop: 6,
        borderRadius: 8,
        minHeight: 64,
        textAlignVertical: 'top',
        paddingHorizontal: 12,
        color: '#252538',
    },
    titleEditInputDark: {
        backgroundColor: '#1E1E2C',
        color: '#fff',
    },
    scrollContent: {
        backgroundColor: 'rgba(245, 245, 245, 1)',
        borderRadius: 9,
        padding: 12,
        paddingBottom: 0,
    },
    scrollContentDark: {
        backgroundColor: '#1E1E2C',
    },
    chatLabel: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        color: '#252538',
        marginBottom: -6,
    },
    chatLabelDark: {
        color: '#fff',
    },
    imageWrapper: {
        borderRadius: 8,
        overflow: 'hidden',
        marginBottom: 6,
    },
    subjectName: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        color: '#252538',
    },
    subjectNameDark: {
        color: '#fff',
    },
});

const TopRightMenu = ({ children, visible, closeMenu, onEdit, id }) => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const dispatch = useDispatch();
    const bookmarkData = useSelector(bookmarkSelector);
    const navigation = useNavigation();
    const onDelete = () => {
        dispatch(bookmarkActions.delete({ 'ids': [id] }));
    };
    useEffect(() => {
        if (bookmarkData?.data?.status) {
            Toast.show({
                position: 'bottom',
                type: 'error',
                text1: bookmarkData?.data?.message,
                visibilityTime: 2000,
                onHide: () => {
                    dispatch(bookmarkActions.reset());
                    navigation.goBack();
                },
            });
        }
    }, [bookmarkData, dispatch, navigation]);

    return (
        <View style={stylesDropdown.wrapper}>
            {children}
            {visible && (
                <Modal transparent animationType="fade" visible={visible}>
                    <TouchableWithoutFeedback onPress={closeMenu}>
                        <View style={stylesDropdown.overlay}>
                            <TouchableWithoutFeedback>
                                <View style={stylesDropdown.menuWrapper}>
                                    <ImageBackground
                                        source={
                                            isDark
                                                ? require('../../../../../assets/icons/union_dark.png')
                                                : require('../../../../../assets/icons/union.png')
                                        }
                                        style={stylesDropdown.dropdown}
                                    >
                                        <TouchableOpacity
                                            style={stylesDropdown.menuItem}
                                            onPress={() => {
                                                onEdit();
                                                closeMenu();
                                            }}
                                        >
                                            <Text style={[stylesDropdown.menuText, isDark && stylesDropdown.menuTextDark]}>Edit Note</Text>
                                            <Image
                                                style={styles?.editPencilImg}
                                                source={require('../../../../../assets/icons/edit_pencil.png')}
                                            />
                                        </TouchableOpacity>
                                        <View style={[stylesDropdown.divider, isDark && stylesDropdown.dividerDark]} />
                                        <TouchableOpacity
                                            style={stylesDropdown.menuItem}
                                            onPress={() => {
                                                onDelete();
                                                closeMenu();
                                            }}
                                        >
                                            <Text style={[stylesDropdown.menuText, isDark && stylesDropdown.menuTextDark]}>Delete Note</Text>
                                            <Image
                                                style={styles?.trashImg}
                                                source={require('../../../../../assets/icons/trash.png')}
                                            />
                                        </TouchableOpacity>
                                    </ImageBackground>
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
    wrapper: {},
    overlay: {
        flex: 1,
    },
    menuWrapper: {
        position: 'absolute',
        top: 46,
        right: 12,
    },
    dropdown: {
        width: 160,
        height: 90,
        justifyContent: 'center',
        paddingTop: 6,
        paddingHorizontal: 16,
        borderRadius: 18,
    },
    menuItem: {
        paddingHorizontal: 6,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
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
