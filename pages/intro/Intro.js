import { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LottieView from 'lottie-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { ThemeActions } from '../../redux/slice/theme/themeSlice';
import { introActions } from '../../redux/slice/intro/introSlice';
import { introSelector } from '../../redux/selector/intro/introSelector';
import { responsiveStyleWrapper } from '../../components/responsive/responsiveStyleWrapper';
const { width, height } = Dimensions.get('window');

export const Intro = ({ navigation }) => {
  const dispatch = useDispatch();
  const introData = useSelector(introSelector);
  const themeMode = useSelector(themeSelector);
  const isLightMode = themeMode === 'light';
  const [contentIndex, setContentIndex] = useState(0);
  const [data, setData] = useState([]);
  useEffect(() => {
    dispatch(introActions.getAll({ 'type': 'intro' }));
    return () => dispatch(introActions.reset());
  }, [dispatch]);
  useEffect(() => {
    console.log(introData?.data);
    if (introData?.data?.data && introData?.data?.data instanceof Array && introData?.data?.data?.length > 0) {
      setData(introData?.data?.data);
    }
  }, [introData]);
  const handleGetStarted = () => {
    if (contentIndex < contentList.length - 1) {
      setContentIndex((prev) => prev + 1);
    } else if (contentIndex === contentList.length - 1) {
      setContentIndex(contentList.length - 1);
      navigation.navigate('login');
    } else {
      setContentIndex(0);
    }
  };
  const handleSkip = () => {
    navigation.navigate('login');
  };
  const handleThemeToggle = () => {
    dispatch(ThemeActions.toggleTheme());
  };
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={'#f37a22'} translucent={false} />
      <View style={styles.imageContainer}>
        <Image
          source={
            {
              uri:
                isLightMode ? data[contentIndex]?.lightImage?.replace('admin', 'api') : data[contentIndex]?.darkImage?.replace('admin', 'api')
            }}
          style={styles.fullScreenImage}
        />
        <Pressable onPress={handleThemeToggle} style={styles.themeToggleContainer}>
          <View
            style={[styles.toggleButton, !isLightMode && styles.toggleButtonInactive]}
          >
            {
              isLightMode ? <Image style={styles.toggleButtonImage} source={require('../../assets/icons/active_sun.png')} /> : <Image style={styles.toggleButtonImage} source={require('../../assets/icons/inactive_sun.png')} />
            }
          </View>
          <View
            style={[styles.toggleButton, isLightMode && styles.toggleButtonInactive]}
          >
            {
              isLightMode ? <Image style={styles.toggleButtonImage} source={require('../../assets/icons/inactive_moon.png')} /> : <Image style={styles.toggleButtonImage} source={require('../../assets/icons/active_moon.png')} />
            }
          </View>
        </Pressable>
      </View>
      <View style={styles.content}>
        <View style={[styles.contentAnimatedWrapper, !isLightMode ? styles.contentMainWrapperActive : styles.contentMainWrapperInactive]}>
          <View style={styles.contentContainer}>
            <View style={styles.contentInnerWrapper}>
              <View style={styles.contentTextWrapper}>
                {/* content header */}
                <View style={{ width: '80%', margin: 'auto' }}>
                  <Text
                    numberOfLines={2}
                    ellipsizeMode="clip"
                    style={[styles.contentHeader, isLightMode ? styles.contentHeaderLight : styles.contentHeaderDark]}>
                    {data[contentIndex]?.title}
                  </Text>
                </View>
                <View style={{ width: '80%', margin: 'auto' }}>
                  {/* content para */}
                  <Text
                    numberOfLines={2}
                    ellipsizeMode="tail"
                    style={[styles.contentPara, isLightMode ? styles.contentParaLight : styles.contentParaDark]}>
                    {data[contentIndex]?.description}
                  </Text>
                </View>
              </View>
              <View
                style={styles.slideStatusBarWrapper}>
                {data?.map((e, i) => {
                  return (
                    <View
                      key={i}
                      style={[styles.slideStatusBar, i === contentIndex ? isLightMode ? styles.slideStatusBarLight : styles.slideStatusBarDark : styles.slideStatusBarInactive]}
                    />
                  );
                })}
              </View>
              <View>
                <View
                  style={styles.actionButtonWrapper}>
                  {data?.length - 1 !== contentIndex ?
                    <TouchableOpacity
                      onPress={handleSkip}
                      style={[styles.actionSkipButton, !isLightMode ? styles.actionSkipDark : styles.actionSkipLight]}>
                      <Text
                        style={styles.actionSkipText}>
                        Skip
                      </Text>
                    </TouchableOpacity> : null}
                  <TouchableOpacity
                    onPress={handleGetStarted}
                    style={styles.actionGetStartedButton}>
                    <Text
                      style={styles.actionGetStartedText}>
                      Get Started
                    </Text>
                    <View style={styles.actionGetStartedIconWrapper}>
                      <LottieView
                        source={require('../../assets/lottie/down_arrow.json')}
                        autoPlay
                        loop
                        duration={750}
                        style={styles.actionGetStartedIcon}
                      />
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const contentList = [
  {
    img: {
      light: require('../../assets/images/intro1.png'),
      dark: require('../../assets/images/intro1_dark.png'),
    },
    header: 'Chat, Snap & Learn with \n AI Homework Assistant',
    list: [
      'Lorem ipsum dolor sit amet, consectetur',
      'adipiscing elit. Cras ac vehicula felis.',
      'Fusce ac mi vitae diam',
    ],
  },
  {
    img: {
      light: require('../../assets/images/intro2.png'),
      dark: require('../../assets/images/intro2_dark.png'),
    },
    header: 'Unleash Your Potential With\n Use of Our Powerful Tools',
    list: [
      'Lorem ipsum dolor sit amet, consectetur',
      'adipiscing elit. Cras ac vehicula felis.',
      'Fusce ac mi vitae diam',
    ],
  },
  {
    img: {
      light: require('../../assets/images/intro3.png'),
      dark: require('../../assets/images/intro3_dark.png'),
    },
    header: 'Unlock New Features With\n Our Premium Version',
    list: [
      'Lorem ipsum dolor sit amet, consectetur',
      'adipiscing elit. Cras ac vehicula felis.',
      'Fusce ac mi vitae diam',
    ],
  },
];

const styles = responsiveStyleWrapper({
  container: {
    backgroundColor: 'white',
    flex: 1,
    position: 'relative',
  },
  imageContainer: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    zIndex: 99,
  },
  fullScreenImage: {
    height: '100%',
    width: '100%',
    resizeMode: 'cover',
  },
  themeToggleContainer: {
    backgroundColor: '#FFF6E7',
    width: 67,
    height: 34.96,
    borderRadius: 36,
    position: 'absolute',
    top: 16,
    right: 16,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4.37,
  },
  toggleButton: {
    height: 29.13,
    width: 29.13,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 36,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  toggleButtonImage: {
    height: 20.39,
    width: 20.39,
  },
  toggleButtonInactive: {
    backgroundColor: 'transparent',
    borderRadius: 36,
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
    top: '62%',
    zIndex: 99,
  },
  contentAnimatedWrapper: {
    height: '100%',
    width: '100%',
  },
  contentMainWrapperActive: {
    backgroundColor: '#181826',
  },
  contentMainWrapperInactive: {
    backgroundColor: '#fff',
  },
  contentContainer: {
    flex: 1,
    height: '100%',
    flexDirection: 'column',
    justifyContent: 'flex-start',
  },
  contentInnerWrapper: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    height: '100%',
    paddingBottom: 36,
  },
  contentTextWrapper: {
    flexDirection: 'column',
    gap: 12,
  },
  contentHeader: {
    fontSize: 24,
    textAlign: 'center',
    fontFamily: 'Lexend-SemiBold',
    fontWeight: '600',
    lineHeight: 29.43,
  },
  contentHeaderDark: {
    color: '#fff',
  },
  contentHeaderLight: {
    color: '#252538',
  },
  contentPara: {
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Montserrat-Regular',
    fontWeight: '400',
    lineHeight: 17.66,
  },
  contentParaLight: {
    color: '#595963',
  },
  contentParaDark: {
    color: '#F2F2F2',
  },
  slideStatusBarWrapper: {
    display: 'flex',
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
  },
  slideStatusBar: {
    height: 5,
    width: 16,
    borderRadius: 2.5,
  },
  slideStatusBarDark: {
    backgroundColor: '#FF9446',
  },
  slideStatusBarLight: {
    backgroundColor: '#FF7F23',
  },
  slideStatusBarInactive: {
    backgroundColor: 'rgba(255, 127, 35, 0.25)',
  },
  actionButtonWrapper: {
    display: 'flex',
    paddingHorizontal: 24,
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom:40
  },
  actionSkipButton: {
    width: 145,
    height: 50,
    borderRadius: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionSkipDark: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  actionSkipLight: {
    backgroundColor: '#FFF6E7',
  },
  actionSkipText: {
    margin: 0,
    color: '#FF7F23',
    fontFamily: 'Lexend-Medium',
    fontSize: 15,
  },
  actionGetStartedButton: {
    backgroundColor: '#FF9446',
    width: 145,
    height: 50,
    borderRadius: 120,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  actionGetStartedText: {
    margin: 0,
    color: '#fff',
    fontFamily: 'Lexend-Medium',
    fontSize: 15,
  },
  actionGetStartedIcon: {
    width: 10,
    height: 10,
    transform: [{ scale: 8 }],
  },
  actionGetStartedIconWrapper: {
    transform: [{ rotate: '-90deg' }],
    marginLeft: 4,
  },
  curvedView: {
    backgroundColor: '#FF7F23',
    height: height - (height / 10),
    position: 'absolute',
    zIndex: 9,
    top: -250,
    left: -width * 0.25,
    width: width * 1.5,
    borderRadius: width * 0.75,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mobileTemplate: {
    height: '100%',
    width: '48%',
    backgroundColor: '#FBE2DD',
    borderWidth: 1.45,
    borderColor: 'rgba(0, 0, 0, 0.3)',
    borderTopLeftRadius: 43.55,
    borderTopRightRadius: 43.55,
    position: 'absolute',
    bottom: 0,
    left: width * 0.384,
    right: 0,
    top: 314,
    zIndex: 0,
  },
  mobileInnerImageWrapper: {
    backgroundColor: '#060405',
    borderRadius: 36.29,
    height: '100%',
    position: 'absolute',
    top: 5.355,
    left: 5.355,
    right: 5.355,
    bottom: 5.355,
  },
  imageWrapper: {
    position: 'absolute',
    top: 7.15,
    left: 7.15,
    right: 7.15,
    bottom: 7.15,
  },
  mobileInnerImage: {
    height: '57%',
    width: '100%',
    borderRadius: 27,
  },
});
