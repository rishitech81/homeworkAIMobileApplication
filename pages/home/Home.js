import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useEffect, useState } from 'react';
import { MainWrapper } from '../../components/mainWrapper/MainWrapper';
import axiosClient from '../../api/axiosClient';
import { useDispatch, useSelector } from 'react-redux';
import { authSelector } from '../../redux/selector/authSelector';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { adminSubjectSelector } from '../../redux/selector/subject/adminSubjectSelector';
import { adminSubjectActions } from '../../redux/slice/subject/adminSubjectSlice';
import { Coin } from '../../components/coin/Coin';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export const Home = ({ navigation }) => {
  const themeMode = useSelector(themeSelector);
  const isDark = themeMode === 'dark';
  const authData = useSelector(authSelector);
  const [subjectData, setSubjectData] = useState([]);
  const dispatch = useDispatch();
  const adminSubjectData = useSelector(adminSubjectSelector);

  useEffect(() => {
    if (authData?.data?.data?.accessToken) {
      axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
      dispatch(adminSubjectActions.getAllSubjects());
    }
  }, [authData, dispatch]);

  const handleNavigation = (screen, subject) => {
    if (authData?.data?.data?.accessToken) {
      axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
    }
    navigation?.navigate(screen, { initialSelectedSubject: subject ?? '' });
  };

  useEffect(() => {
    if (adminSubjectData?.data?.rows?.length > 0) {
      setSubjectData(adminSubjectData.data.rows.map(e => e.subject));
    }
  }, [adminSubjectData]);

  return (
    <MainWrapper isDark={isDark} style={styles.main}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollViewContainer}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        extraScrollHeight={100} // Increased for better visibility
        enableAutomaticScroll={true}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerContainer}>
          <View style={styles.langAndCoinContainer}>
            {/* <TouchableOpacity style={[styles.langButton, isDark && styles.logOutButtonDark]}>
              <Text style={[styles.langText, isDark && styles.langTextDark]}>EN</Text>
              <Image source={require('../../assets/icons/bottom_arrow.png')} />
            </TouchableOpacity> */}
            <Coin onRequestFinished={()=>{}} />
          </View>
        </View>

        <View style={styles.contentContainer}>
          <Text style={[styles.welcomeText, isDark && styles.langTextDark]}>Welcome</Text>
          <View style={styles.helpTextContainer}>
            <Text style={[styles.helpText, isDark && styles.langTextDark]}>How may I Help You today?</Text>
          </View>

          <View style={styles.scanMain}>
            <TouchableOpacity
              onPress={() => navigation.navigate('scanTask')}
              style={[styles.scanContainer, isDark && styles.scanContainerDark]}
            >
              <Image
                source={require('../../assets/icons/scan.png')}
                style={styles.scanImg}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          <Text style={[styles.scanHereText, isDark && styles.textWhite]}>Scan Here</Text>
          <Text style={[styles.orText, isDark && styles.textWhite]}>or</Text>

          <View style={styles.subjectContainer}>
            {subjectData?.map((elem, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleNavigation('scanTask', elem)}
                style={[styles.subjectChip, isDark && styles.subjectChipDark]}
              >
                <Text style={[styles.subjectChipText, isDark && styles.subjectChipTextDark]}>
                  {elem}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </KeyboardAwareScrollView>
    </MainWrapper>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  scrollViewContainer: {
    flexGrow: 1,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 16,
  },
  langAndCoinContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
  },
  langButton: {
    borderWidth: 1,
    borderColor: 'rgba(165, 165, 165, 0.25)',
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 17.48,
    // width: 45,
    paddingHorizontal:12,
    justifyContent: 'center',
  },
  logOutButtonDark: {
    backgroundColor: '#2F2F3F',
  },
  langText: {
    color: '#252538',
    fontFamily: 'Lexend-Light',
    fontSize: 12,
  },
  langTextDark: {
    color: '#F2F2F2',
  },
  welcomeText: {
    fontFamily: 'Lexend-Medium',
    fontSize: 15,
    color: '#292929',
    textAlign: 'center',
    marginTop: 8,
  },
  helpTextContainer: {
    marginTop: 6,
    maxWidth: '75%',
    alignSelf: 'center',
  },
  helpText: {
    fontFamily: 'Lexend-SemiBold',
    fontSize: 24,
    color: '#252538',
    textAlign: 'center',
  },
  scanMain: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  scanContainer: {
    backgroundColor: '#FF7F23',
    padding: 21.5,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanContainerDark: {
    backgroundColor: '#FF9446',
  },
  scanImg: {
    height: 50,
    width: 50,
  },
  scanHereText: {
    fontFamily: 'Lexend-Medium',
    fontSize: 15,
    color: '#252538',
    textAlign: 'center',
  },
  textWhite: {
    color: '#FFFFFF',
  },
  orText: {
    fontFamily: 'Montserrat-Regular',
    fontSize: 14,
    color: '#595963',
    textAlign: 'center',
    marginVertical: 12,
  },
  subjectContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  subjectChip: {
    //shadowColor: '#ccc',
    elevation: 8,
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 17,
    borderRadius: 17.48,
    borderWidth: 1,
    //borderColor: '#fff',
    borderColor:"#FF7F23",
    shadowColor: '#FF7F23',
  },
  subjectChipDark: {
    shadowColor: '#b3b3b3',
    elevation: 6,
    backgroundColor: '#2F2F3F',
    //borderColor: 'rgba(165, 165, 165, 0.25)',
    borderColor:"#FF7F23",
    borderWidth: 1,
  },
  subjectChipText: {
    fontFamily: 'Lexend-Light',
    fontSize: 13.5,
    color: '#292929',
    lineHeight: 18,
    // textTransform: 'capitalize',
  },
  subjectChipTextDark: {
    color: '#F2F2F2',
  },
});
