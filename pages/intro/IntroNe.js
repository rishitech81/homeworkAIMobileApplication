import { Image, Text,View } from 'react-native';

export const Intro = ()=>{
    return(
        <View style={{flex:1,position:'absolute',top:0,left:0,right:0,bottom:0}}>
            <Image
            source={require('../../assets/images/intro_light_img.png')}
            style={{
                height:'100%',
                width:'100%',
                resizeMode:'contain'
            }}
            />
        </View>
    );
};
