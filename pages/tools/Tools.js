import { Dimensions, Image, Text, TouchableOpacity, View, ScrollView, StyleSheet, Platform } from 'react-native';
import { Fragment, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import axiosClient from '../../api/axiosClient';
import { authSelector } from '../../redux/selector/authSelector';
import { pick, types } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';
import { useChat } from '../../components/ChatContext';
import { Trial } from '../subscription/trial/Trial';
import { subscriptionSelector } from '../../redux/selector/subscription/subscriptionSelector';
import { subscriptionActions } from '../../redux/slice/subscription/subscriptionSlice';

const { width } = Dimensions.get('window');

export const Tools = ({ navigation, setIsLoggedIn }) => {
    const [isSelected] = useState('');
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const authData = useSelector(authSelector);
    const [isShowMore, setShowMore] = useState(false);
    const [chatLimitModal, setChatLimitModal] = useState({ 'status': false, 'message': '', 'desc': '' });
    const subscriptionData = useSelector(subscriptionSelector);
    const dispatch = useDispatch();
    const { onAsk } = useChat();
    useEffect(() => {
        if (authData?.data?.data?.accessToken) {
            axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
        }
    }, [authData]);
    useEffect(() => {
        dispatch(subscriptionActions.activePlan());
        return () => dispatch(subscriptionActions.reset());
    }, [dispatch]);
    const handleNavigation = (screen) => {
        navigation?.navigate(screen);
    };
    const mimeTypeMap = {
        //image: ['image/*'],
        image: Platform.OS === 'ios' ? ['public.image'] : ['image/*'],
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
    const openGallery = async (docTypes = '', text = '', type = '') => {
        try {
            // Support both string and array inputs
            const typesArray = Array.isArray(docTypes) ? docTypes : [docTypes];

            // Get all matching MIME types and remove duplicates
            const mimeTypes = typesArray.flatMap(docType => mimeTypeMap[docType] || []);
            const uniqueMimeTypes = [...new Set(mimeTypes.length > 0 ? mimeTypes : ['*/*'])];

            const result = await pick({
                allowMultiSelection: false,
                type: docTypes === 'audio' ? types.audio : uniqueMimeTypes,
            });

            if (result && result.length > 0) {
                let file = result[0];
                const fileName = file.name ?? `file_${Date.now()}`;
                const localPath = `${RNFS.CachesDirectoryPath}/${fileName}`;
                const pathWithoutPrefix = localPath.replace('file://', '');

                await RNFS.copyFile(file.uri, pathWithoutPrefix);

                const exists = await RNFS.exists(pathWithoutPrefix);
                if (!exists) {
                    ////console.error('Copied file not found at:', pathWithoutPrefix);
                    return;
                }

                const finalUri = `file://${pathWithoutPrefix}`;
                const contentType = typesArray.includes('image') ? 'image' : 'file';

                navigation?.navigate('chats', {
                    initialImage: finalUri,
                    initialMessage: text,
                    type: type ? type : '',
                    contentType,
                });
            }
        } catch (err) {
            if (err.code !== 'DOCUMENT_PICKER_CANCELED') {
                ////console.error('Picker Error:', err);
            }
        }
    };
    const navigationChatOnTextContent = (value = '', type = '') => {
        onAsk(null, null, null);
        navigation?.navigate('chats', {
            initialMessage: value,
            userType: 'ai',
            type: type,
        });
    };
    const checkSubscription = () => {
        if (!subscriptionData?.data?.data?.type) {
            setChatLimitModal({ 'status': true, 'message': 'You need to be a Subscribed user to use these features', 'desc': '' });
            return false;
        } else {
            if (subscriptionData?.data?.data?.type === 'go') {
                setChatLimitModal({ 'status': true, 'message': 'Please upgrade to PRO Plan to use this feature', 'desc': 'Please note that upgraded subscription plan will reflect in your next billing cycle' });
                return false;
            } else {
                setChatLimitModal({ 'status': false, 'message': '', 'desc': '' });
                return true;
            }
        }
    };

    useEffect(() => {
        console.log(chatLimitModal);
    }, [chatLimitModal]);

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
                            <Text style={styles.cardTitle} numberOfLines={1} ellipsizeMode="tail">Hello!</Text>
                            <Text style={styles.cardSubtitle} numberOfLines={1} ellipsizeMode="tail">Start a chat</Text>
                        </View>
                    </TouchableOpacity>
                    <View style={styles.topRightCardContainer}>
                        <TouchableOpacity onPress={() => {
                            openGallery('image', 'Image to Text');
                        }} style={[styles.toolCard, isDark && styles.toolCardDark]}>
                            <View style={styles.toolCardContent}>
                                <Image
                                    source={require('../../assets/icons/img_to_text.png')}
                                    style={styles.toolIcon}
                                />
                                <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.toolText, isDark && styles.toolTextDark]}>Image to Text</Text>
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
                                {/* <View style={[styles.toolIconContainer, styles.yellowIcon]}>
                                    <Image
                                        source={require('../../assets/icons/audio_to_text.png')}
                                        style={styles.toolIcon}
                                    />
                                </View> */}
                                <Image
                                    source={require('../../assets/icons/audio_to_text.png')}
                                    style={styles.toolIcon}
                                />
                                <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.toolText, isDark && styles.toolTextDark]}>Audio to Text</Text>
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
                            if (checkSubscription()) {
                                navigationChatOnTextContent(COMMANDS.diagramgenerator, 'diagramgenerator');
                            }
                        }}
                        style={[styles.gridItem, isDark && styles.gridItemDark]}>
                        <View style={styles.gridItemHeader}>
                            <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                <Image
                                    source={require('../../assets/icons/diagram_generator.png')}
                                    style={styles.gridIcon}
                                />
                            </View>
                            <View style={[styles.proBadge, isDark && styles?.proBadgeDark]}>
                                <Text style={styles.proBadgeText}>PRO</Text>
                            </View>
                        </View>
                        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Diagram Generator</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => {
                            if (checkSubscription()) {
                                navigationChatOnTextContent(COMMANDS.paraphraser, 'paraphraser');
                            }
                        }}
                        style={[styles.gridItem, isDark && styles.gridItemDark]}>
                        <View style={styles.gridItemHeader}>
                            <View style={[styles.gridIconContainer, styles.orangeIcon]}>
                                <Image
                                    source={require('../../assets/icons/paraphraser.png')}
                                    style={styles.gridIcon}
                                />
                            </View>
                            <View style={[styles.proBadge, isDark && styles?.proBadgeDark]}>
                                <Text style={styles.proBadgeText}>PRO</Text>
                            </View>
                        </View>
                        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Paraphraser</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.gridRow}>
                    <TouchableOpacity
                        onPress={() => {
                            if (checkSubscription()) {
                                navigationChatOnTextContent(COMMANDS.essaygrader, 'essaygrader');
                            }
                        }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                        <View style={styles.gridItemHeader}>
                            <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                <Image
                                    source={require('../../assets/icons/essay_grader.png')}
                                    style={styles.gridIcon}
                                />
                            </View>
                            <View style={[styles.proBadge, isDark && styles?.proBadgeDark]}>
                                <Text style={styles.proBadgeText}>PRO</Text>
                            </View>
                        </View>
                        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Essay Grader</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => {
                        if (checkSubscription()) {
                            openGallery('', 'Scan this Document', 'import');
                        }
                    }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                        <View style={styles.gridItemHeader}>
                            <View style={[styles.gridIconContainer, styles.yellowIcon]}>
                                <Image
                                    source={require('../../assets/icons/import.png')}
                                    style={styles.gridIcon}
                                />
                            </View>
                            <View style={[styles.proBadge, isDark && styles?.proBadgeDark]}>
                                <Text style={styles.proBadgeText}>PRO</Text>
                            </View>
                        </View>
                        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Import</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.gridRow}>
                    <TouchableOpacity
                        onPress={() => {
                            if (checkSubscription()) {
                                navigationChatOnTextContent(COMMANDS.essaychecker, 'essaychecker');
                            }
                        }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                        <View style={styles.gridItemHeader}>
                            <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                <Image
                                    source={require('../../assets/icons/essay_checker.png')}
                                    style={styles.gridIcon}
                                />
                            </View>
                            <View style={[styles.proBadge, isDark && styles?.proBadgeDark]}>
                                <Text style={styles.proBadgeText}>PRO</Text>
                            </View>
                        </View>
                        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Essay Checker</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => {
                        if (checkSubscription()) {
                            openGallery('ppt', 'Scan this PPT', 'pptscanner');
                        }
                    }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                        <View style={styles.gridItemHeader}>
                            <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                <Image
                                    source={require('../../assets/icons/ppt_scanner.png')}
                                    style={styles.gridIcon}
                                />
                            </View>
                            <View style={[styles.proBadge, isDark && styles?.proBadgeDark]}>
                                <Text style={styles.proBadgeText}>PRO</Text>
                            </View>
                        </View>
                        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>PPT Scanner</Text>
                    </TouchableOpacity>
                </View>
                {isShowMore ?
                    <View>
                        <View style={styles.gridRow}>
                            <TouchableOpacity
                                onPress={() => {
                                    if (checkSubscription()) {
                                        openGallery(['pdf', 'doc'], 'Scan this Document', 'researchpaperreviewer');
                                    }
                                }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                                <View style={styles.gridItemHeader}>
                                    <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                        <Image
                                            source={require('../../assets/icons/essay_checker.png')}
                                            style={styles.gridIcon}
                                        />
                                    </View>
                                    <View style={[styles.proBadge, isDark && styles?.proBadgeDark]}>
                                        <Text style={styles.proBadgeText}>PRO</Text>
                                    </View>
                                </View>
                                <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Research Paper Reviewer</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => {
                                    navigationChatOnTextContent('Hi there! I’m your AI assistant creating tests and quizzes. Tell me the subject, topic, and type of questions you want (multiple choice, true/false, short answer, essay), and I’ll generate a ready-to-use test.');
                                }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                                <View style={styles.gridItemHeader}>
                                    <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                        <Image
                                            source={require('../../assets/icons/essay_checker.png')}
                                            style={styles.gridIcon}
                                        />
                                    </View>
                                    {/* <View style={styles.proBadge}>
                                        <Text style={styles.proBadgeText}>PRO</Text>
                                    </View> */}
                                </View>
                                <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Test Generator</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.gridRow}>
                            <TouchableOpacity
                                onPress={() => {
                                    openGallery(['pdf', 'doc', 'image'], 'Scan this Book');
                                }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                                <View style={styles.gridItemHeader}>
                                    <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                        <Image
                                            source={require('../../assets/icons/essay_checker.png')}
                                            style={styles.gridIcon}
                                        />
                                    </View>
                                    {/* <View style={styles.proBadge}>
                                        <Text style={styles.proBadgeText}>PRO</Text>
                                    </View> */}
                                </View>
                                <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Book Scan</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => {
                                    if (checkSubscription()) {
                                        openGallery(['pdf', 'doc', 'image'], 'Scan this Document', 'quizextract');
                                    }
                                }} style={[styles.gridItem, isDark && styles.gridItemDark]}>
                                <View style={styles.gridItemHeader}>
                                    <View style={[styles.gridIconContainer, styles.blueIcon]}>
                                        <Image
                                            source={require('../../assets/icons/essay_checker.png')}
                                            style={styles.gridIcon}
                                        />
                                    </View>
                                    <View style={[styles.proBadge, isDark && styles?.proBadgeDark]}>
                                        <Text style={styles.proBadgeText}>PRO</Text>
                                    </View>
                                </View>
                                <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.gridItemText, isDark && styles.gridItemTextDark]}>Quiz Extract</Text>
                            </TouchableOpacity>
                        </View>
                    </View> : null
                }

                <View style={styles.showMoreContainer}>
                    <TouchableOpacity onPress={() => { setShowMore(!isShowMore); }} style={styles.showMoreButton}>
                        <Text style={styles.showMoreText}>Show {isShowMore ? 'less' : 'more'}</Text>
                        <Image
                            source={require('../../assets/icons/colored_chevron_bottom.png')}
                            // eslint-disable-next-line react-native/no-inline-styles
                            style={[styles.showMoreIcon, { transform: isShowMore ? 'rotate(180deg)' : 'rotate(0deg)' }]}
                        />
                    </TouchableOpacity>
                    <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.categoriesTitle, isDark && styles.categoriesTitleDark]}>Categories</Text>
                </View>

                {/* Categories container */}
                <View style={styles.categoriesOuterContainer}>
                    {
                        chipList?.map((elem, index) => {
                            return (
                                <Fragment key={index}>
                                    <View key={index} style={styles.categoryContainer}>
                                        <View style={styles.categoryImageContainer}>
                                            <Image
                                                source={elem?.img}
                                                style={styles.categoryImage}
                                            />
                                        </View>
                                        <View style={styles.categoryTextContainer}>
                                            <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.categoryTitle, isDark && styles.categoryTitleDark]}>{elem?.label}</Text>
                                            <View style={styles.chipListContainer}>
                                                {elem?.items?.map((subItem, subIndex) => {
                                                    return (
                                                        <TouchableOpacity
                                                            onPress={() => {
                                                                if (subItem?.subscription === 'PRO') {
                                                                    if (checkSubscription()) {
                                                                        navigationChatOnTextContent(subItem?.command, subItem?.type);
                                                                    }
                                                                } else {
                                                                    navigationChatOnTextContent(subItem?.command, subItem?.type);
                                                                }
                                                            }} key={subIndex} style={[styles.chipItem, isDark && styles.chipItemDark]}>
                                                            <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.chipText, isDark && styles.chipTextDark]}>{subItem?.label}</Text>
                                                            {subItem?.subscription && (
                                                                <View style={[styles.proBadge, isDark && styles?.proBadgeDark]}>
                                                                    <Text style={styles.proBadgeText}>PRO</Text>
                                                                </View>
                                                            )}
                                                        </TouchableOpacity>
                                                    );
                                                })}
                                            </View>
                                        </View>
                                    </View>
                                    {index !== chipList?.length - 1 ? <View style={[styles.divider, isDark && styles.dividerDark]} /> : null}
                                </Fragment>
                            );
                        })
                    }
                </View>
            </ScrollView>
            <Trial notRedirected={true} open={chatLimitModal?.status} line1={chatLimitModal?.message} line2={chatLimitModal?.desc} onClose={() => setChatLimitModal({ 'status': false, 'message': '' })} />
        </MainWrapper>
    );
};

const chipList = [
    {
        'label': 'Study',
        'img': require('../../assets/images/category/study.png'),
        'items': [
            { label: 'Ask', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to answer your questions on any subject. Just ask me anything — from facts and definitions to advice and explanations.', 'type': '' },
            { label: 'Explain', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you understand any topic. Ask me to explain concepts, solve problems step-by-step, or summarize key points', 'type': 'explain' },
            { label: 'Rewrite', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you rewrite or simplify your study notes, explanations, or textbook passages to make learning easier and clearer', 'type': 'rewrite' },
            { label: 'Guides', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant — designed to help students create, customize, and review study guides on various topics.', 'type': 'guides' },
        ],
    },
    {
        'label': 'Compose',
        'img': require('../../assets/images/category/compose.png'),
        'items': [
            { label: 'Essay', subscription: undefined, 'command': 'Hi there! I’m your AI assistant— designed to help users draft, outline, and improve essays.', 'type': '' },
            { label: 'Poem', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant— designed to help users craft poems with style, theme, and tone options', 'type': 'poem' },
            { label: 'Blog', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant— designed to help users draft, outline, and polish blog posts.', 'type': 'blog' },
            { label: 'Script', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant — designed to create engaging scripts. Tell me your topic, format (video, play, podcast), and key points, and I’ll help you draft scenes or dialogue.', 'type': 'script' },
            { label: 'Story', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant— designed to help users create, develop, and polish stories.', 'type': 'story' },
            { label: 'News Article', subscription: 'PRO', 'command': 'Hi there! I’m your AI  assistant — designed to help you write accurate and engaging news articles. Provide me with the topic, key facts, and angle, and I’ll help you draft a professional news story.', 'type': 'newsarticle' },
        ],
    },
    {
        'label': 'Enrich',
        'img': require('../../assets/images/category/study.png'),
        'items': [
            { label: 'Simplify', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to help you either simplify difficult text for easier understanding or enrich simple sentences with more details and style. Just provide your text and choose what you want!', 'type': '' },
            { label: 'Refine', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help users enhance their writing by making it more vivid, polished, and impactful.', 'type': 'refine' },
        ],
    },
    {
        'label': 'Code',
        'img': require('../../assets/images/category/compose.png'),
        'items': [
            { label: 'Analyze', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to help you analyze and improve your code. Paste your code snippet, and I’ll find bugs, explain logic, suggest optimizations, or help debug errors', 'type': '' },
            { label: 'Debug', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you find and fix errors in your code. Paste your code snippet and describe the issue, and I’ll help debug and suggest fixes', 'type': 'debug' },
            { label: 'Optimize', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you improve your code. Share your code snippet, and I’ll suggest ways to make it faster, cleaner, and more efficient.', 'type': 'debug' },
        ],
    },
    {
        'label': 'Language',
        'img': require('../../assets/images/category/study.png'),
        'items': [
            { label: 'Grammar Check', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to help you correct grammar, punctuation, and improve clarity. Just paste your text, and I’ll find errors and suggest fixes!', 'type': '' },
            { label: 'Translate', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to help you translate text instantly. Just provide the text and tell me the target language!', 'type': '' },
            { label: 'Pronounce', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you pronounce words and phrases correctly. Just type the word or sentence, and I’ll guide you with phonetic spelling and audio examples!', 'type': 'pronounce' },
        ],
    },
    {
        'label': 'Summarize',
        'img': require('../../assets/images/category/compose.png'),
        'items': [
            { label: 'Text', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to help you quickly summarize articles, essays, or any text. Paste your text, and I’ll give you a clear, brief summary!', 'type': '' },
            { label: 'Book', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to help you understand and summarize books quickly. Share the book title or upload the text, and I’ll provide a clear summary or key takeaways', 'type': '' },
            { label: 'Keywords', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you pull out the most important keywords from your text. Paste your content, and I’ll identify key terms and phrases!', 'type': 'keywords' },
        ],
    },
    {
        'label': 'Research',
        'img': require('../../assets/images/category/study.png'),
        'items': [
            { label: 'Plagiarism', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to help you check your research papers for plagiarism. Upload your text or paste it here, and I’ll scan for copied content and provide a detailed report.', 'type': '' },
            { label: 'Explore', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to help you explore research topics, gather resources, and generate ideas. Tell me your area of interest or question, and I’ll help you dive deeper!', 'type': '' },
            { label: 'Survey', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you create, analyze, and interpret surveys for your research projects. Tell me your topic or upload your survey data! deeper!', 'type': 'survey' },
            { label: 'Review', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you review research papers effectively. Upload a paper or share the text, and I’ll provide a summary, highlight strengths and weaknesses, and suggest improvements.', 'type': 'review' },
        ],
    },
    {
        'label': 'Visualize',
        'img': require('../../assets/images/category/compose.png'),
        'items': [
            { label: 'Illustrate', subscription: undefined, 'command': 'Hi there! I’m your AI assistant here to help you create visual illustrations, diagrams, or concept sketches. Tell me what you want to visualize, and I’ll generate descriptions or guide you through the process!', 'type': '' },
            { label: 'Chart', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you create and understand charts from your data. Share your data or describe what you want to visualize, and I’ll generate the best chart for it!', 'type': 'chart' },
            { label: 'Map', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant help you create maps from your location data or describe geographic visualizations. Share your data or tell me what you want to map!', 'type': 'map' },
            { label: 'Graph', subscription: 'PRO', 'command': 'Hi there! I’m your AI assistant here to help you create and explore graphs showing relationships or networks. Share your data or describe your graph, and I’ll help visualize it!', 'type': 'graph' },
        ],
    },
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
        paddingBottom: 120,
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
        fontFamily: 'Lexend-Medium',
        color: '#252538',
    },
    headerTitleDark: {
        color: '#FFFFFF',
    },

    // Top Cards
    topCardContainer: {
        flexDirection: 'row',
        alignItems: 'stretch',
        gap: 10,
        paddingHorizontal: 16,
    },
    topLeftCard: {
        backgroundColor: '#FF7F23',
        flex: 1,
        borderRadius: 16,
        position: 'relative',
        height: 114,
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
        padding: 16,
    },
    cardTitle: {
        fontSize: 24,
        fontWeight: '600',
        fontFamily: 'Lexend-SemiBold',
        color: '#FFFFFF',
        lineHeight: 29,
    },
    cardSubtitle: {
        fontSize: 14,
        fontFamily: 'Lexend-Medium',
        fontWeight: '500',
        color: '#FFFFFF',
        marginTop: 4,
    },
    topRightCardContainer: {
        flex: 1,
        gap: 10,
        justifyContent: 'space-between',
    },
    toolCard: {
        width: '100%',
        minHeight: 52,
        borderWidth: 1,
        borderColor: 'rgba(165, 165, 165, 0.25)',
        borderRadius: 16,
        flexDirection: 'row',
        padding: 12,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    toolCardDark: {
        backgroundColor: 'rgba(47, 47, 63, 1)',
    },
    toolCardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    toolIcon: {
        width: 24,
        height: 24,
        resizeMode: 'contain',
    },
    toolText: {
        color: '#252538',
        fontSize: 12,
        fontFamily: 'Lexend-Regular',
        fontWeight: '400',
        flex: 1,
        flexShrink: 1,
    },
    toolTextDark: {
        color: '#FFFFFF',
    },
    chevronIcon: {
        width: 16,
        height: 16,
        resizeMode: 'contain',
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
    // toolIcon: {
    //     height: 24,
    //     width: 24,
    //     resizeMode: 'contain',
    // },
    // toolText: {
    //     color: '#252538',
    //     fontSize: 13,
    //     fontFamily: 'Lexend-Regular',
    //     fontWeight: '400',
    //     flexShrink: 1,
    // },
    // toolTextDark: {
    //     color: '#FFFFFF',
    // },
    // chevronIcon: {
    //     height: 15,
    //     width: 15,
    //     resizeMode: 'contain',
    // },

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
        width: '48%',
        height: 97,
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        //backgroundColor:'red'
    },
    gridIconContainer: {
        width: 40,
        height: 40,
        padding: 8,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 100,

    },
    gridIcon: {
        width: 24,
        height: 24,
        resizeMode: 'contain',
    },
    gridItemText: {
        fontSize: 14,
        fontWeight: '400',
        color: '#252538',
        marginTop: 8,
    },
    gridItemTextDark: {
        color: '#FFFFFF',
    },
    proBadge: {
        width: 27,
        height: 15,
        backgroundColor: '#FFF6E7',
        borderRadius: 100,
        justifyContent: 'center',
        alignItems: 'center',
    },
    proBadgeDark: {
        backgroundColor: 'rgba(255, 127, 35, 0.25)',
    },
    proBadgeText: {
        fontSize: 8,
        fontFamily: 'Lexend-Medium',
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
        gap: 8,
        borderWidth: 1.7,
        borderColor: '#FF9446',
        borderRadius: 50,
        paddingHorizontal: 16,
        paddingVertical: 8,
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
        fontSize: 16,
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
        flexDirection: 'row',
        gap: 16,
    },
    categoryImageContainer: {
        width: 80,
        height: 80,
        borderRadius: 12,
    },
    categoryImage: {
        height: '100%',
        width: '100%',
        borderRadius: 12,
        resizeMode: 'cover',
    },
    categoryTextContainer: {
        flex: 1,
        gap: 8,
        marginTop: -4,
    },
    categoryTitle: {
        fontFamily: 'Lexend-Medium',
        fontSize: 16,
        color: '#252538',
    },
    categoryTitleDark: {
        color: '#FFFFFF',
    },
    chipListContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chipItem: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#C4C4C4',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    chipItemDark: {
        borderColor: 'rgba(165, 165, 165, 0.25)',
        backgroundColor: '#2F2F3F',
    },
    chipText: {
        fontSize: 12,
        fontFamily: 'Lexend-Light',
        color: '#252538',
    },
    chipTextDark: {
        color: '#FFFFFF',
    },
    divider: {
        width: '100%',
        backgroundColor: 'rgba(165, 165, 165, 0.25)',
        height: 1,
        marginVertical: 16,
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
        flex: 1,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
    },
    bottomBarIconContainer: {
        width: 24,
        height: 24,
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
