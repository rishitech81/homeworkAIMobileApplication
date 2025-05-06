import { Button, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const Home = ({ navigation, setIsLoggedIn }) => {
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('refreshToken');
      setIsLoggedIn(false);
      navigation.navigate('intro');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <View style={{flex:1,justifyContent:"center",alignItems:"center"}}>
      <TouchableOpacity onPress={handleLogout} style={{backgroundColor:"#FF7F23",paddingVertical:12,paddingHorizontal:36,borderRadius:6}}>
        <Text style={{fontFamily:"Lexend",color:"#fff"}}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
};
