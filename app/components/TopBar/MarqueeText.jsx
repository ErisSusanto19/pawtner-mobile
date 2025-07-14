import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Easing, I18nManager } from 'react-native';

const MARQUEE_SPEED_FACTOR = 35;
const PAUSE_DURATION = 2000;
const SEPARATOR_WIDTH = 50;

const MarqueeText = ({ text, style }) => {
  const [containerWidth, setContainerWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);
  const animatedValue = useRef(new Animated.Value(0)).current;

  const [instanceKey, setInstanceKey] = useState(0);
  useEffect(() => {
    setTextWidth(0);
    setContainerWidth(0);
    animatedValue.setValue(0);
    setInstanceKey(prevKey => prevKey + 1);
  }, [text]);

  const shouldAnimate = textWidth > containerWidth && containerWidth > 0;

  useEffect(() => {
    if (!shouldAnimate) {
      return;
    }

    const scrollDistance = textWidth + SEPARATOR_WIDTH;
    const duration = (scrollDistance / MARQUEE_SPEED_FACTOR) * 1000;

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: PAUSE_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: I18nManager.isRTL ? scrollDistance : -scrollDistance,
          duration: duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [shouldAnimate, textWidth, containerWidth, animatedValue]);

  return (
    <View
      style={styles.container}
      key={instanceKey}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      <View style={{ opacity: containerWidth && textWidth ? 1 : 0 }}>
        {shouldAnimate ? (
          <Animated.View
            style={[
              styles.marqueeContainer,
              { transform: [{ translateX: animatedValue }] },
            ]}
          >
          
            <Text
              onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
              style={style}
            >
              {text}
            </Text>
            <View style={{ width: SEPARATOR_WIDTH }} />
            <Text style={style}>{text}</Text>
          </Animated.View>
        ) : (
          <Text
            onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
            style={[style, styles.staticText]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {text}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  marqueeContainer: {
    flexDirection: 'row',
  },
  staticText: {
    textAlign: 'center',
  },
});

export default MarqueeText;