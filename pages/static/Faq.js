/* eslint-disable react-native/no-inline-styles */
import { useEffect, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    Text,
    View,
    TouchableOpacity,
    Image,
    TextInput,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { staticSelector } from '../../redux/selector/static/staticSelector';
import { staticActions } from '../../redux/slice/static/staticSlice';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import { BackButton } from '../../components/button/BackButton';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';
import { useNavigation } from '@react-navigation/native';
const { width } = Dimensions.get('window');

export const Faq = () => {
    const themeMode = useSelector(themeSelector);
    const isDark = themeMode === 'dark';
    const dispatch = useDispatch();
    const staticData = useSelector(staticSelector);
    const [data, setData] = useState();
    const [filteredData, setFilteredData] = useState();
    const [selected, setSelected] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const navigation = useNavigation();

    useEffect(() => {
        dispatch(staticActions.terms({ type: 'faq' }));
        return () => dispatch(staticActions.reset());
    }, [dispatch]);

    useEffect(() => {
        if (
            staticData?.data?.data &&
            staticData?.data?.data instanceof Array &&
            staticData?.data?.data?.length > 0
        ) {
            console.log(staticData?.data?.data);
            setData(staticData?.data?.data);
            setFilteredData(staticData?.data?.data);
        }
    }, [staticData]);

    useEffect(() => {
        if (searchQuery.trim() === '') {
            setFilteredData(data);
        } else {
            const filtered = data?.filter(item =>
                item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredData(filtered);
        }
    }, [searchQuery, data]);

    const toggleSelected = (index) => {
        if (index === selected) {
            setSelected();
        } else {
            setSelected(index);
        }
    };

    return (
        <MainWrapper isDark={isDark} style={styles?.main}>
            <View style={[styles?.headerContainer]}>
                <BackButton isDark={isDark} />
                <Text style={[styles.headerText, isDark && { color: '#FFFFFF' }]}>FAQ</Text>
            </View>

            <View style={{ paddingHorizontal: 16, position: 'relative' }}>
                <TextInput
                    placeholder="Search here"
                    placeholderTextColor={isDark ? '#F2F2F2' : '#595963'}
                    style={{
                        borderWidth: 1,
                        borderColor: 'rgba(165, 165, 165, 0.25)',
                        backgroundColor: isDark ? '#2F2F3F' : '#fff',
                        height: 48,
                        borderRadius: 8,
                        alignContent: 'center',
                        paddingLeft: 40,
                        fontFamily: 'Montserrat-Regular',
                        color: isDark ? '#fff' : '#252538',
                    }}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                <View style={{ position: 'absolute', top: 0, bottom: 0, left: 32, height: '100%', flexDirection: 'row', alignItems: 'center' }}>
                    <Image source={isDark ? require('../../assets/icons/search_dark.png') : require('../../assets/icons/search.png')} style={{ width: 14, height: 14, resizeMode: 'cover' }} />
                </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 16, padding: 16, paddingBottom: 24 }}>
                <TouchableOpacity
                    onPress={() => navigation.navigate('myPlan')}
                    style={{
                        backgroundColor: isDark ? '#2F2F3F' : '#fff7f1',
                        borderWidth: 1,
                        borderColor: isDark ? '#FF9446' : '#fff7f1',
                        paddingVertical: 19,
                        paddingHorizontal: 21,
                        borderRadius: 15,
                        flexDirection: 'column',
                        gap: 4,
                        width: width / 2 - 24,
                    }}>
                    <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 14, color: '#FF7F23' }} numberOfLines={1} ellipsizeMode="tail">Subscription Plans</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <Text style={{ fontFamily: 'Lexend-Light', fontSize: 12, color: isDark ? '#F2F2F2' : '#595963' }}>Show details</Text>
                        <Image source={require('../../assets/icons/colored_chevron_right.png')} style={{ width: 15, height: 15, resizeMode: 'contain', tintColor: '#FF7F23' }} />
                    </View>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => navigation.navigate('profile')}
                    style={{
                        backgroundColor: isDark ? '#2F2F3F' : '#edf4ff',
                        borderWidth: 1,
                        borderColor: isDark ? '#4793FF' : '#edf4ff',
                        paddingVertical: 19,
                        paddingHorizontal: 21,
                        borderRadius: 15,
                        flexDirection: 'column',
                        gap: 4,
                        width: width / 2 - 24,
                    }}>
                    <Text style={{ fontFamily: 'Lexend-Medium', fontSize: 14, color: '#4793FF' }} numberOfLines={1} ellipsizeMode="tail">Tokens Usage</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <Text style={{ fontFamily: 'Lexend-Light', fontSize: 12, color: isDark ? '#F2F2F2' : '#595963' }}>Show details</Text>
                        <Image source={require('../../assets/icons/colored_chevron_right.png')} style={{ width: 15, height: 15, resizeMode: 'contain', tintColor: '#4793FF' }} />
                    </View>
                </TouchableOpacity>
            </View>
            <View style={{ flex: 1 }}>
                <ScrollView showsVerticalScrollIndicator={false} style={{ paddingHorizontal: 16 }}>
                    {filteredData?.length > 0 ? (
                        filteredData?.map((elem, index) => {
                            return (
                                <TouchableOpacity onPress={() => { toggleSelected(index); }} key={index} style={{
                                    backgroundColor: isDark ? '#181826' : '#fff7f1',
                                    paddingHorizontal: 21,
                                    paddingVertical: 16,
                                    borderRadius: 9,
                                    marginBottom: 12,
                                    borderWidth: 1,
                                    borderColor: isDark ? 'rgba(165, 165, 165, 0.25)' : '#fff7f1',
                                }}>
                                    <View style={{ gap: 12 }}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                                            <Text style={{ fontFamily: 'Lexend-Regular', fontSize: 14, color: isDark ? '#FFFFFF' : '#252538' }}>{elem?.title}</Text>
                                            <Image source={require('../../assets/icons/colored_chevron_bottom.png')} style={{ width: 15, height: 15, resizeMode: 'contain', tintColor: '#FF7F23', transform: [{ rotate: selected === index ? '180deg' : '0deg' }] }} />
                                        </View>
                                        {selected === index ?
                                            <Text style={{ fontFamily: 'Lexend-Light', fontSize: 14, color: isDark ? '#F2F2F2' : '#595963' }}>{elem?.description}</Text> : null}
                                    </View>
                                </TouchableOpacity>
                            );
                        })
                    ) : (
                        <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}>
                            <Text style={{ fontFamily: 'Lexend-Regular', fontSize: 14, color: isDark ? '#F2F2F2' : '#252538' }}>
                                No results found
                            </Text>
                        </View>
                    )}
                </ScrollView>
            </View>
        </MainWrapper >
    );
};
const styles = responsiveStyleWrapper({
    main: {
        justifyContent: 'flex-start',
        paddingHorizontal: 0,
        paddingVertical: 0,
    },
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
    },
    headerText: {
        fontFamily: 'Lexend-Medium',
        fontSize: 20,
        color: '#252538',
    },
});

export const htmlTagsStyles = {
    h1: {
        fontSize: 28,
        fontFamily: 'Lexend-Bold',
        marginBottom: 12,
        color: '#595963',
    },
    h2: {
        fontSize: 24,
        fontFamily: 'Lexend-Bold',
        marginBottom: 10,
        color: '#595963',
    },
    h3: {
        fontSize: 20,
        fontFamily: 'Lexend-Medium',
        marginBottom: 8,
        color: '#595963',
    },
    h4: {
        fontFamily: 'Lexend-Medium',
        fontSize: 18,
        marginBottom: 12,
    },
    h5: {
        fontFamily: 'Lexend-Medium',
        fontSize: 16,
        marginBottom: 12,
        color: '#595963',
    },
    h6: {
        fontFamily: 'Lexend-Medium',
        fontSize: 14,
        marginBottom: 12,
        color: '#595963',
    },
    p: {
        fontSize: 16,
        fontFamily: 'Lexend-Light',
        color: '#595963',
        lineHeight: 20,
    },
    strong: {
        fontFamily: 'Lexend-Medium',
        fontWeight: '500',
        color: '#595963',
    },
    em: {
        fontStyle: 'italic',
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    blockquote: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#f0f0f0',
        borderLeftWidth: 4,
        borderLeftColor: '#ccc',
        marginVertical: 8,
        fontFamily: 'Lexend-Light',
    },
    code: {
        backgroundColor: '#eee',
        padding: 4,
        borderRadius: 4,
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    pre: {
        backgroundColor: '#eee',
        padding: 8,
        borderRadius: 4,
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    a: {
        color: '#007AFF',
        fontFamily: 'Lexend-Light',
    },
    li: {
        fontFamily: 'Lexend-Light',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        color: '#595963',
    },
    ul: {
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    ol: {
        fontFamily: 'Lexend-Light',
        color: '#595963',
    },
    hr: {
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        marginBottom: 12,
        fontFamily: 'Lexend-Light',
    },
    th: {
        fontFamily: 'Lexend-Bold',
        padding: 8,
        color: '#595963',
    },
    td: {
        fontFamily: 'Lexend-Light',
        padding: 8,
        color: '#595963',
    },
};
