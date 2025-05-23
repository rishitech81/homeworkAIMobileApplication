import { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import LottieView from 'lottie-react-native';
import { Animations } from '../../components/animations/Animations';
import { SafeAreaView } from 'react-native-safe-area-context';

export const Intro = ({ navigation }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark' ? true : false;
  useEffect(() => {
    setLightMode(colorScheme === 'dark' ? true : false);
  }, [colorScheme]);
  const [isLightMode, setLightMode] = useState(false);
  const [contentIndex, setContentIndex] = useState(0);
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
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.image}>
        <View style={styles.mobileTemplate}>
          <View style={styles.mobileInnerTemplate}>
            <View style={styles.mobileInnerImageWrapper}>
              <Image
                style={styles.mobileInnerImage}
                resizeMode="cover"
                source={isDark ? contentList[contentIndex]?.img?.dark : contentList[contentIndex]?.img?.light}
              />
            </View>
          </View>
        </View>
        <Pressable onPress={() => { setLightMode(!isLightMode); }} style={styles.themeToggleContainer}>
          <View
            style={[styles.toggleButton, isLightMode ? styles.toggleButtonInactive : styles.toggleButtonActive]}
          >
            {
              isLightMode ? <Image source={require('../../assets/icons/inactive_sun.png')} /> : <Image source={require('../../assets/icons/active_sun.png')} />
            }
          </View>
          <View
            style={[styles.toggleButton, isLightMode ? styles.toggleButtonInactive : styles.toggleButtonActive]}
          >
            {
              !isLightMode ? <Image source={require('../../assets/icons/inactive_moon.png')} /> : <Image source={require('../../assets/icons/active_moon.png')} />
            }
          </View>
        </Pressable>
      </View>
      <View style={styles.content}>
        <Animations.fade
          key={isLightMode}
          duration={500}
          style={styles.contentAnimatedWrapper}>
          <View style={[styles.contentAnimatedWrapper, isLightMode ? styles.contentMainWrapperActive : styles.contentMainWrapperInactive]}>
            <View style={[styles.contentAnimatedWrapper, styles.contentTopEmptyWrapper]} />
            <View style={styles.contentContainer}>
              <Animations.scale duration={500} key={contentIndex}>
                {/* content header */}
                <Text
                  style={[styles.contentHeader, !isLightMode ? styles.contentHeaderLight : styles.contentHeaderDark]}>
                  {contentList[contentIndex].header}
                </Text>
                {/* content para */}
                <Text
                  style={[styles.contentPara, !isLightMode ? styles.contentParaLight : styles.contentParaDark]}>
                  {contentList[contentIndex].list[0]}
                </Text>
                <Text
                  style={[styles.contentPara, !isLightMode ? styles.contentParaLight : styles.contentParaDark]}>
                  {contentList[contentIndex].list[1]}
                </Text>
                <Text
                  style={[styles.contentPara, !isLightMode ? styles.contentParaLight : styles.contentParaDark]}>
                  {contentList[contentIndex].list[2]}
                </Text>
              </Animations.scale>
              <View
                style={styles.slideStatusBarWrapper}>
                {contentList.map((e, i) => {
                  return (
                    <View
                      key={i}
                      style={[styles.slideStatusBar, i === contentIndex ? !isLightMode ? styles.slideStatusBarLight : styles.slideStatusBarDark : styles.slideStatusBarInactive]}
                    />
                  );
                })}
              </View>
              <View
                style={styles.actionButtonWrapper}>
                <TouchableOpacity
                  onPress={handleSkip}
                  style={[styles.actionSkipButton, isLightMode ? styles.actionSkipDark : styles.actionSkipLight]}>
                  <Text
                    style={styles.actionSkipText}>
                    Skip
                  </Text>
                </TouchableOpacity>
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
                      duration={1000}
                      style={styles.actionGetStartedIcon}
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Animations.fade>
      </View>
    </SafeAreaView>
  );
};
const contentList = [
  {
    img: {
      light: require('../../assets/images/intro_first.png'),
      dark: require('../../assets/images/intro_first_dark.png'),
    },
    header: 'Chat, Snap & Learn with AI Homework Assistant',
    list: [
      'Lorem ipsum dolor sit amet, consectetur',
      'adipiscing elit. Cras ac vehicula felis.',
      'Fusce ac mi vitae diam',
    ],
  },
  {
    img: {
      light: require('../../assets/images/intro_second.png'),
      dark: require('../../assets/images/intro_second_dark.png'),
    },
    header: 'Unleash Your Potential With Use of Our Powerful Tools',
    list: [
      'Lorem ipsum dolor sit amet, consectetur',
      'adipiscing elit. Cras ac vehicula felis.',
      'Fusce ac mi vitae diam',
    ],
  },
  {
    img: {
      light: require('../../assets/images/intro_third.png'),
      dark: require('../../assets/images/intro_third_dark.png'),
    },
    header: 'Unlock New Features With Our Premium Version',
    list: [
      'Lorem ipsum dolor sit amet, consectetur',
      'adipiscing elit. Cras ac vehicula felis.',
      'Fusce ac mi vitae diam',
    ],
  },
];
const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    flex: 1,
    position: 'relative',
  },
  image: {
    flex: 1,
    backgroundColor: '#ff7f23',
    borderBottomRightRadius: '100%',
    borderBottomStartRadius: '100%',
    borderBottomWidth: 1,
    borderBottomColor: 'lightgray',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    overflow: 'hidden',
    height: '50%',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9,
  },
  mobileTemplate: {
    height: '85%',
    width: '60%',
    backgroundColor: 'white',
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: 'lightgray',
    borderRadius: 36,
    padding: 4,
    marginBottom: -12,
  },
  mobileInnerTemplate: {
    height: '100%',
    width: '100%',
    borderRadius: 36,
    backgroundColor: 'white',
    position: 'relative',
  },
  mobileInnerImageWrapper: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow:'hidden',
    borderWidth: 8,
    borderBottomWidth: 0,
    borderColor: '#060405',
    borderRadius:36,
    // backgroundColor:'red',
  },
  mobileInnerImage: {
    height: '100%',
    width: '100%',
  },
  themeToggleContainer: {
    backgroundColor: '#FFF6E7',
    width: '67px',
    height: '35px',
    borderRadius: 36,
    position: 'absolute',
    top: 12,
    right: 12,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 6,
    gap: 6,
  },
  toggleButton: {
    height: '30px',
    width: '30px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: '100%',
  },
  toggleButtonActive: {
    backgroundColor: 'white',
  },
  toggleButtonInactive: {
    backgroundColor: 'transparent',
  },
  content: {
    flex: 1,
  },
  contentAnimatedWrapper: {
    flex: 1,
  },
  contentMainWrapperActive: {
    backgroundColor: '#181826',
  },
  contentMainWrapperInactive: {
    backgroundColor: '#fff',
  },
  contentTopEmptyWrapper: {
    height: '40%',
  },
  contentContainer: {
    flex: 1,
    height: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 24,
  },
  contentHeader: {
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 12,
    fontFamily: 'Lexend-Bold',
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
    fontFamily: 'Montserrat',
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
    gap: 4,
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
    backgroundColor: '#FFF6E7',
  },
  actionButtonWrapper: {
    display: 'flex',
    paddingHorizontal: 24,
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionSkipButton: {
    width: '50%',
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
    fontWeight: '500',
    color: '#FF7F23',
    fontFamily: 'Lexend',
    fontSize: 15,
  },
  actionGetStartedButton: {
    backgroundColor: '#FF9446',
    width: '50%',
    height: 50,
    borderRadius: 120,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  actionGetStartedText: {
    margin: 0,
    fontWeight: '500',
    color: '#fff',
    fontFamily: 'Lexend',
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
});
