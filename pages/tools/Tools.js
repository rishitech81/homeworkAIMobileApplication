import { Dimensions, Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TouchableOpacity, useColorScheme, View, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import axiosClient from '../../api/axiosClient';
import { authSelector } from '../../redux/selector/authSelector';
import ImageCropPicker from 'react-native-image-crop-picker';
import { keepLocalCopy, pick } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import { stat } from 'react-native-blob-util';

const { width } = Dimensions.get('window');

export const Tools = ({ navigation, setIsLoggedIn }) => {
    const [isSelected, setIsSelected] = useState('');
    const theme = useColorScheme();
    const isDark = theme === 'dark';
    const authData = useSelector(authSelector);
    const [imageUri, setImageUri] = useState('');

    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem('refreshToken');
            setIsLoggedIn(false);
            GoogleSignin?.signOut();
            navigation?.navigate('intro');
        } catch (error) {
            console.log('Logout failed:');
        }
    };

    useEffect(() => {
        if (authData?.data?.data?.accessToken) {
            axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
        }
    }, [authData]);

    const handleNavigation = (screen) => {
        navigation?.navigate(screen);
    };
    const mimeTypeMap = {
        image: ['image/*'],
        audio: ['audio/*'],
        video: ['video/*'],
        pdf: ['application/pdf'],
        doc: [
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
        ppt: [
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        ],
        excel: [
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
    };

    const openGallery = async (docType = '', text = '', type = '') => {
        try {
            const mimeTypes = mimeTypeMap[docType] ?? ['*/*'];

            const result = await pick({
                allowMultiSelection: false,
                type: mimeTypes,
            });

            if (result && result.length > 0) {
                let file = result[0];
                const fileName = file.name ?? `file_${Date.now()}`;
                const localPath = `${RNFS.CachesDirectoryPath}/${fileName}`;
                const pathWithoutPrefix = localPath.replace('file://', '');

                await RNFS.copyFile(file.uri, pathWithoutPrefix);

                const exists = await RNFS.exists(pathWithoutPrefix);
                if (!exists) {
                    console.error('Copied file not found at:', pathWithoutPrefix);
                    return;
                }

                const finalUri = `file://${pathWithoutPrefix}`;
                if (type) {
                    navigation?.navigate('chats', {
                        initialImage: finalUri,
                        initialMessage: text,
                        type: 'import',
                        contentType: docType !== 'image' ? 'file' : 'image',
                    });
                } else {
                    navigation?.navigate('chats', {
                        initialImage: finalUri,
                        initialMessage: text,
                        contentType: docType !== 'image' ? 'file' : 'image',
                    });
                }
            }
        } catch (err) {
            if (err.code !== 'DOCUMENT_PICKER_CANCELED') {
                //console.error('Picker Error:', err);
            }
        }
    };

    const navigationChatOnTextContent = (value, type) => {
        navigation?.navigate('chats', {
            initialMessage: value,
            userType: 'ai',
            type: type,
        });
    };

    return (
        <MainWrapper isDark={isDark} style={styles.main}>
            <View style={styles.headerContainer}>
                <View style={styles.headerTitleContainer}>
                    <Text style={[styles.headerTitle, isDark && styles.headerTitleDark]}>Tools</Text>
                </View>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollViewContent}
                keyboardShouldPersistTaps="handled"
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.flexFull}
                >
                    <View style={styles.topCardContainer}>
                        <TouchableOpacity
                            onPress={() => {
                                navigation?.navigate('chats', {
                                    initialMessage: 'Hello!',
                                });
                            }}
                            style={styles.topLeftCard}>
                            <Image
                                source={require('../../assets/banners/tools_mask.png')}
                                style={styles.cardMask}
                            />
                            <View style={styles.topLeftCardContent}>
                                <Text style={styles.cardTitle}>Hello!</Text>
                                <Text style={styles.cardSubtitle}>Start a chat</Text>
                            </View>
                        </TouchableOpacity>
                        <View style={styles.topRightCardContainer}>
                            <TouchableOpacity onPress={() => {
                                openGallery('image', 'Image to Text');
                            }} style={[styles.toolCard, isDark && styles.toolCardDark]}>
                                <View style={styles.toolCardContent}>
                                    <View style={[styles.toolIconContainer, styles.orangeIcon]}>
                                        <Image
                                            source={require('../../assets/icons/img_to_text.png')}
                                            style={styles.toolIcon}
                                        />
                                    </View>
                                    <Text style={[styles.toolText, isDark && styles.toolTextDark]}>Image to Text</Text>
                                </View>
                                <Image
                                    source={require('../../assets/icons/colored_chevron_right.png')}
                                    style={styles.chevronIcon}
                                />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => {
                                openGallery('audio', 'Audio to Text');
                            }} style={[styles.toolCard, isDark && styles.toolCardDark]}>
                                <View style={styles.toolCardContent}>
                                    <View style={[styles.toolIconContainer, styles.yellowIcon]}>
                                        <Image
                                            source={require('../../assets/icons/audio_to_text.png')}
                                            style={styles.toolIcon}
                                        />
                                    </View>
                                    <Text style={[styles.toolText, isDark && styles.toolTextDark]}>Audio to Text</Text>
                                </View>
                                <Image
                                    source={require('../../assets/icons/colored_chevron_right.png')}
                                    style={styles.chevronIcon}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Tool Grid */}
                    <View style={styles.gridRow}>
                        <TouchableOpacity
                            onPress={() => {
                                navigationChatOnTextContent(COMMANDS.diagramgenerator, 'diagramgenerator');
                            }}
                            style={[styles.gridItem, isDark && styles.gridItemDark]}>
                            <View style={styles.gridItemHeader}>
                                <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                    <Image
                                        source={require('../../assets/icons/diagram_generator.png')}
                                        style={styles.gridIcon}
                                    />
                                </View>
                                <View style={styles.proBadge}>
                                    <Text style={styles.proBadgeText}>PRO</Text>
                                </View>
                            </View>
                            <Text style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Diagram Generator</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => {
                                navigationChatOnTextContent(COMMANDS.paraphraser, 'paraphraser');
                            }}
                            style={[styles.gridItem, isDark && styles.gridItemDark]}>
                            <View style={styles.gridItemHeader}>
                                <View style={[styles.gridIconContainer, styles.orangeIcon]}>
                                    <Image
                                        source={require('../../assets/icons/paraphraser.png')}
                                        style={styles.gridIcon}
                                    />
                                </View>
                                <View style={styles.proBadge}>
                                    <Text style={styles.proBadgeText}>PRO</Text>
                                </View>
                            </View>
                            <Text style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Paraphraser</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.gridRow}>
                        <TouchableOpacity
                            onPress={() => {
                                navigationChatOnTextContent(COMMANDS.essaygrader, 'essaygrader');
                            }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                            <View style={styles.gridItemHeader}>
                                <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                    <Image
                                        source={require('../../assets/icons/essay_grader.png')}
                                        style={styles.gridIcon}
                                    />
                                </View>
                                <View style={styles.proBadge}>
                                    <Text style={styles.proBadgeText}>PRO</Text>
                                </View>
                            </View>
                            <Text style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Essay Grader</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => {
                            openGallery('', 'Scan this Document','import');
                        }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                            <View style={styles.gridItemHeader}>
                                <View style={[styles.gridIconContainer, styles.yellowIcon]}>
                                    <Image
                                        source={require('../../assets/icons/import.png')}
                                        style={styles.gridIcon}
                                    />
                                </View>
                                <View style={styles.proBadge}>
                                    <Text style={styles.proBadgeText}>PRO</Text>
                                </View>
                            </View>
                            <Text style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Import</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.gridRow}>
                        <TouchableOpacity
                            onPress={() => {
                                navigationChatOnTextContent(COMMANDS.essaychecker, 'essaychecker');
                            }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                            <View style={styles.gridItemHeader}>
                                <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                    <Image
                                        source={require('../../assets/icons/essay_checker.png')}
                                        style={styles.gridIcon}
                                    />
                                </View>
                                <View style={styles.proBadge}>
                                    <Text style={styles.proBadgeText}>PRO</Text>
                                </View>
                            </View>
                            <Text style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Essay Checker</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => {
                            openGallery('ppt', 'Scan this PPT');
                        }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                            <View style={styles.gridItemHeader}>
                                <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                    <Image
                                        source={require('../../assets/icons/ppt_scanner.png')}
                                        style={styles.gridIcon}
                                    />
                                </View>
                                <View style={styles.proBadge}>
                                    <Text style={styles.proBadgeText}>PRO</Text>
                                </View>
                            </View>
                            <Text style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>PPT Scanner</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.showMoreContainer}>
                        <TouchableOpacity style={styles.showMoreButton}>
                            <Text style={styles.showMoreText}>Show more</Text>
                            <Image
                                source={require('../../assets/icons/colored_chevron_bottom.png')}
                                style={styles.showMoreIcon}
                            />
                        </TouchableOpacity>
                        <Text style={[styles.categoriesTitle, isDark && styles.categoriesTitleDark]}>Categories</Text>
                    </View>

                    {/* Categories container */}
                    <View style={styles.categoriesOuterContainer}>
                        {/* Study */}
                        <View style={styles.categoryContainer}>
                            <View style={styles.categoryImageContainer}>
                                <Image
                                    source={require('../../assets/images/category/study.png')}
                                    style={styles.categoryImage}
                                />
                            </View>
                            <View style={styles.categoryTextContainer}>
                                <Text style={[styles.categoryTitle, isDark && styles.categoryTitleDark]}>Study</Text>
                                <View style={styles.chipListContainer}>
                                    {chipList?.map((item, index) => (
                                        <View key={index} style={[styles.chipItem, isDark && styles.chipItemDark]}>
                                            <Text style={[styles.chipText, isDark && styles.chipTextDark]}>{item?.text}</Text>
                                            {item?.subscription && (
                                                <View style={styles.proBadge}>
                                                    <Text style={styles.proBadgeText}>PRO</Text>
                                                </View>
                                            )}
                                        </View>
                                    ))}
                                </View>
                            </View>
                        </View>

                        {/* Divider */}
                        <View style={[styles.divider, isDark && styles.dividerDark]} />

                        {/* Compose */}
                        <View style={[styles.categoryContainer]}>
                            <View style={styles.categoryImageContainer}>
                                <Image
                                    source={require('../../assets/images/category/compose.png')}
                                    style={styles.categoryImage}
                                />
                            </View>
                            <View style={styles.categoryTextContainer}>
                                <Text style={[styles.categoryTitle, isDark && styles.categoryTitleDark]}>Compose</Text>
                                <View style={styles.chipListContainer}>
                                    {chipList?.map((item, index) => (
                                        <View key={index} style={[styles.chipItem, isDark && styles.chipItemDark]}>
                                            <Text style={[styles.chipText, isDark && styles.chipTextDark]}>{item?.text}</Text>
                                            {item?.subscription && (
                                                <View style={styles.proBadge}>
                                                    <Text style={styles.proBadgeText}>{item?.subscription}</Text>
                                                </View>
                                            )}
                                        </View>
                                    ))}
                                </View>
                            </View>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </ScrollView>

            {/* Bottom Navigation */}
            <View style={[styles.bottomBarContainer, isDark && styles.bottomBarContainerDark]}>
                {DATA?.map((elem, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.bottomBarItem}
                        onPress={() => { handleNavigation(elem?.screen); }}
                    >
                        <View style={styles.bottomBarIconContainer}>
                            <Image
                                source={elem?.img}
                                style={[
                                    styles.bottomBarIcon,
                                    { transform: [{ scale: isSelected === index ? 1.2 : 1 }] },
                                ]}
                            />
                        </View>
                        <Text style={[
                            styles.bottomBarText,
                            isSelected === index && styles.bottomBarTextActive,
                            isDark && isSelected === index && styles.bottomBarTextActiveDark,
                        ]}>
                            {elem?.text}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </MainWrapper>
    );
};

const chipList = [
    { text: 'Ask', subscription: undefined },
    { text: 'Explain', subscription: 'PRO' },
    { text: 'Rewrite', subscription: undefined },
    { text: 'Guides', subscription: 'PRO' },
];

const DATA = [
    { img: require('../../assets/icons/library.png'), text: 'Library', screen: undefined },
    { img: require('../../assets/icons/tools.png'), text: 'Tools', screen: undefined },
    { img: require('../../assets/icons/scan_icon_inactive.png'), text: 'Scan & Solve', screen: 'root' },
    { img: require('../../assets/icons/tutor.png'), text: 'Tutors', screen: undefined },
    { img: require('../../assets/icons/profile.png'), text: 'Profile', screen: 'profile' },
];

const COMMANDS = {
    'paraphraser': 'Hi there! I’m your AI assistant for smart writing.smart rewriter. Paste any sentence or paragraph, and I’ll rephrase it to match your needs: clearer, simpler, more formal, more creative — your call!',
    'diagramgenerator': 'Hi there! I’m your AI assistant for turning ideas into diagrams. Just describe a system, process, hierarchy, or concept — I’ll generate a clear visual for you!',
    'essaygrader': 'Hi there! I’m your AI assistant for essay evaluation. Paste your essay, and I’ll analyze it for structure, clarity, grammar, originality, and argument strength.',
    'essaychecker': 'Hi there! I’m your AI assistant for proofreading and reviewing essays. Paste your essay, and I’ll check it for grammar, spelling, plagiarism, clarity, and overall writing quality.',
};

const styles = StyleSheet.create({
    main: {
        justifyContent: 'flex-start',
        paddingHorizontal: 0,
        paddingVertical: 0,
    },
    flexFull: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollViewContent: {
        paddingBottom: 20,
    },
    headerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    headerTitleContainer: {
        width: '100%',
        alignItems: 'start',
        justifyContent: 'flex-start',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '500',
        color: '#252538',
    },
    headerTitleDark: {
        color: '#FFFFFF',
    },

    // Top Cards
    topCardContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        padding: 16,
        paddingTop: 0,
    },
    topLeftCard: {
        backgroundColor: '#FF7F23',
        flex: 2,
        borderRadius: 16,
        aspectRatio: 4.8 / 3,
        position: 'relative',
    },
    cardMask: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
        borderRadius: 16,
    },
    topLeftCardContent: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        marginLeft: 12,
        marginTop: 6,
    },
    cardTitle: {
        fontSize: 24,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    cardSubtitle: {
        fontSize: 14,
        fontWeight: '500',
        color: '#FFFFFF',
    },
    topRightCardContainer: {
        flex: 2,
        aspectRatio: 4.9 / 3,
        gap: 10,
        justifyContent: 'space-between',
    },
    toolCard: {
        width: '100%',
        height: '46%',
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 16,
        flexDirection: 'row',
        padding: 8,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    toolCardDark: {
        backgroundColor: 'rgba(47, 47, 63, 1)',
    },
    toolCardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    toolIconContainer: {
        height: '100%',
        aspectRatio: 1 / 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 100,
    },
    orangeIcon: {
        backgroundColor: '#FF9446',
    },
    yellowIcon: {
        backgroundColor: '#FCC939',
    },
    blueIcon: {
        backgroundColor: '#4793FF',
    },
    toolIcon: {
        height: 18,
        width: 18,
    },
    toolText: {
        color: '#252538',
        fontSize: 14,
        fontWeight: '500',
    },
    toolTextDark: {
        color: '#FFFFFF',
    },
    chevronIcon: {
        height: 16,
        width: 16,
    },

    // Grid Items
    gridRow: {
        flexDirection: 'row',
        gap: 10,
        paddingHorizontal: 16,
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 10,
    },
    gridItem: {
        width: '49%',
        aspectRatio: 4 / 2,
        justifyContent: 'space-between',
        borderRadius: 18,
        padding: 12,
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
    },
    gridItemDark: {
        backgroundColor: '#2F2F3F',
    },
    gridItemHeader: {
        height: '55%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'start',
    },
    gridIconContainer: {
        height: '100%',
        padding: 8,
        aspectRatio: 1 / 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 100,
    },
    gridIcon: {
        height: '100%',
        width: '100%',
        resizeMode: 'contain',
    },
    gridItemText: {
        width: '100%',
        fontSize: 14,
        fontWeight: '400',
        color: '#252538',
    },
    gridItemTextDark: {
        color: '#FFFFFF',
    },
    proBadge: {
        paddingHorizontal: 10,
        paddingVertical: 2,
        height: 16,
        backgroundColor: 'rgba(255, 127, 35, 0.25)',
        borderRadius: 100,
        justifyContent: 'center',
        alignItems: 'center',
    },
    proBadgeText: {
        fontSize: 8,
        fontWeight: '500',
        color: '#FF7F23',
    },

    // Show More Section
    showMoreContainer: {
        width: '100%',
        padding: 16,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    showMoreButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderWidth: 1.7,
        borderColor: '#FF9446',
        borderRadius: 50,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    showMoreText: {
        fontSize: 14,
        fontWeight: '400',
        color: '#FF9446',
    },
    showMoreIcon: {
        height: 18,
        width: 18,
        resizeMode: 'contain',
    },
    categoriesTitle: {
        width: '100%',
        textAlign: 'left',
        fontSize: 15,
        fontWeight: '500',
        color: '#252538',
    },
    categoriesTitleDark: {
        color: '#FFFFFF',
    },

    categoriesOuterContainer: {
        width: '100%',
        paddingHorizontal: 16,
    },
    categoryContainer: {
        width: '100%',
        aspectRatio: 3 / 1,
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'space-between',
    },
    categoryImageContainer: {
        height: '100%',
        borderRadius: 15,
        aspectRatio: 1 / 1,
    },
    categoryImage: {
        height: '100%',
        width: '100%',
        resizeMode: 'contain',
    },
    categoryTextContainer: {
        height: '100%',
        aspectRatio: 7.6 / 4,
        borderRadius: 15,
        gap: 12,
        justifyContent: 'space-between',
    },
    categoryTitle: {
        fontSize: 16,
        fontWeight: '500',
        color: '#252538',
    },
    categoryTitleDark: {
        color: '#FFFFFF',
    },
    chipListContainer: {
        width: '100%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    chipItem: {
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: '#C4C4C4',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    chipItemDark: {
        borderColor: 'rgba(165, 165, 165, 0.25)',
        backgroundColor: '#2F2F3F',
    },
    chipText: {
        fontSize: 14,
        fontWeight: '500',
        lineHeight: 18,
        color: '#252538',
    },
    chipTextDark: {
        color: '#FFFFFF',
    },
    divider: {
        width: '100%',
        backgroundColor: 'rgba(165, 165, 165, 0.25)',
        height: 1,
        marginVertical: 12,
    },
    dividerDark: {
        backgroundColor: 'rgba(165, 165, 165, 0.25)',
    },
    bottomBarContainer: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 12,
        backgroundColor: 'white',
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    bottomBarContainerDark: {
        backgroundColor: '#2F2F3F',
    },
    bottomBarItem: {
        width: width / DATA?.length,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    bottomBarIconContainer: {
        width: 25,
        height: 25,
    },
    bottomBarIcon: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain',
    },
    bottomBarText: {
        fontSize: 12,
        color: '#595963',
    },
    bottomBarTextActive: {
        color: '#252538',
    },
    bottomBarTextActiveDark: {
        color: '#fff',
    },
});
