/* eslint-disable react-hooks/exhaustive-deps */
import { TouchableOpacity, Text, Image, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { themeSelector } from '../../redux/selector/theme/themeSelector';
import { subscriptionSelector } from '../../redux/selector/subscription/subscriptionSelector';
import { subscriptionActions } from '../../redux/slice/subscription/subscriptionSlice';
import { useCallback, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { authSelector } from '../../redux/selector/authSelector';
import axiosClient from '../../api/axiosClient';

export const Coin = ({ isRefresh = false, onRequestFinished }) => {
  const themeMode = useSelector(themeSelector);
  const isDark = themeMode === 'dark';
  const dispatch = useDispatch();
  const coinData = useSelector(subscriptionSelector);
  const authData = useSelector(authSelector);
  useFocusEffect(
    useCallback(() => {
      if (authData?.data?.data?.accessToken) {
        axiosClient.defaults.headers.common.Authorization = `Bearer ${authData?.data?.data?.accessToken}`;
      }
      dispatch(subscriptionActions.activePlan());
      onRequestFinished(true);
    }, [dispatch, isRefresh, authData])
  );
  function formatNumber(num = 0) {
    if (num) {
      if (num >= 1e9) {
        return (num / 1e9).toFixed(2).replace(/\.0$/, '') + 'B';
      }
      if (num >= 1e6) {
        return (num / 1e6).toFixed(2).replace(/\.0$/, '') + 'M';
      }
      if (num >= 1e3) {
        return (num / 1e3).toFixed(2).replace(/\.0$/, '') + 'k';
      }
    }
    return num.toString();
  }
  return (
    <TouchableOpacity style={[styles.coinButton, isDark && styles.logOutButtonDark]}>
      <Image style={styles.coinImage} source={require('../../assets/icons/coin.png')} />
      <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.langText, isDark && styles.langTextDark]}>{formatNumber(coinData?.data?.data?.tokensBalance)}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  coinButton: {
    borderWidth: 1,
    borderColor: 'rgba(165, 165, 165, 0.25)',
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 17.48,
    paddingHorizontal: 12,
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
  coinImage: {
    height: 15,
    width: 15,
    resizeMode: 'contain',
  },
});
