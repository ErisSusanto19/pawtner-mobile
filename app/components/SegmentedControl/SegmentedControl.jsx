import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, I18nManager } from 'react-native';
import { colors } from '../../constants/colors';

const PADDING = 4; // Define padding as a constant

const SegmentedControl = ({ segments, onFilterChange }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const animation = useRef(new Animated.Value(0)).current;
    const [containerWidth, setContainerWidth] = useState(0);

    const segmentWidth = containerWidth > 0 
        ? (containerWidth - (PADDING * 2)) / segments.length 
        : 0;

    // Move slider to initial position without animation when width is first measured
    useEffect(() => {
        if (segmentWidth > 0) {
            const initialPosition = I18nManager.isRTL 
                ? -(activeIndex * segmentWidth) 
                : (activeIndex * segmentWidth);
            animation.setValue(initialPosition + PADDING);
        }
    }, [segmentWidth]);


    const handlePress = (index) => {
        onFilterChange(segments[index]);
        setActiveIndex(index);
        const toValue = I18nManager.isRTL
            ? -(index * segmentWidth)
            : (index * segmentWidth);

        Animated.spring(animation, {
            toValue: toValue + PADDING,
            useNativeDriver: false,
        }).start();
    };

    const sliderStyle = {
        width: segmentWidth,
        left: animation,
    };

    return (
        <View 
            style={styles.container}
            onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}
        >
            {segmentWidth > 0 && (
                <Animated.View style={[styles.slider, sliderStyle]} />
            )}
            
            {segments.map((segment, index) => (
                <TouchableOpacity
                    key={segment}
                    style={styles.segmentButton}
                    onPress={() => handlePress(index)}
                    activeOpacity={0.7}
                >
                    <Text style={[
                        styles.segmentText,
                        activeIndex === index ? styles.activeText : styles.inactiveText
                    ]}>
                        {segment}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: colors.buttonSecondaryBg,
        borderRadius: 12,
        height: 44,
        padding: PADDING,
        overflow: 'hidden',
    },
    slider: {
        position: 'absolute',
        top: PADDING,
        height: '100%',
        backgroundColor: colors.appBackground,
        borderRadius: 8,
        borderColor: colors.inputBorder,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 3,
    },
    segmentButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    segmentText: {
        fontSize: 15,
        fontFamily: 'Nunito_600SemiBold',
    },
    activeText: {
        color: colors.textPrimary,
    },
    inactiveText: {
        color: colors.textSecondary,
    },
});

export default SegmentedControl;