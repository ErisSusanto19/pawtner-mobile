import React from 'react';
import { Image } from 'react-native';

const PawIcon = ({ color, size }) => (
    <Image
        source={require('../../../assets/paw.png')}
        style={{
            width: size,
            height: size,
            tintColor: color,
        }}
    />
);

export default PawIcon;