import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, Animated, Easing } from "react-native";


const MARQUEE_SPEED_FACTOR = 25;
const PAUSE_DURATION = 2000; 
const SEPARATOR_WIDTH = 50;

const MarqueeText = ({ text, style }) => {
  const [containerWidth, setContainerWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);
  const animatedValue = useRef(new Animated.Value(0)).current;

  const shouldAnimate = textWidth > containerWidth;

  useEffect(() => {
    if (!shouldAnimate) {
      animatedValue.setValue(0);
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
          toValue: -scrollDistance,
          duration: duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [shouldAnimate, textWidth, containerWidth]);

  return (
    <View
      style={styles.container}
      onLayout={(e) => {
        if (containerWidth === 0) setContainerWidth(e.nativeEvent.layout.width);
      }}
    >
      {!shouldAnimate && (
        <Text
          numberOfLines={1}
          style={[style, styles.staticText]}
          onLayout={(e) => {
            if (textWidth === 0) setTextWidth(e.nativeEvent.layout.width);
          }}
        >
          {text}
        </Text>
      )}

      {shouldAnimate && (
        <Animated.View
          style={[
            styles.marqueeContainer,
            { transform: [{ translateX: animatedValue }] },
          ]}
        >
          {/* We render the text twice for a seamless loop */}
          <Text numberOfLines={1} style={style}>
            {text}
          </Text>
          <View style={{ width: SEPARATOR_WIDTH }} />
          <Text numberOfLines={1} style={style}>
            {text}
          </Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  marqueeContainer: {
    flexDirection: "row",
    alignItems: "center",
    position: "absolute",
  },
  staticText: {
    textAlign: "center",
  },
});

export default MarqueeText;
