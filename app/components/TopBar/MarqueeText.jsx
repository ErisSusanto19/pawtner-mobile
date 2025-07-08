import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, Animated, Easing } from "react-native";

const MarqueeText = ({ text, style }) => {
  const [textWidth, setTextWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const shouldAnimate = textWidth > containerWidth;

  useEffect(() => {
    if (shouldAnimate) {
      const duration = (textWidth + containerWidth) * 15; // Adjust speed by changing 15

      const animation = Animated.loop(
        Animated.sequence([
          // 1. Animate from right to left
          Animated.timing(animatedValue, {
            toValue: -textWidth,
            duration: duration,
            delay: 1000, // Initial delay before starting
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          // 2. Reset to the start position instantly
          Animated.timing(animatedValue, {
            toValue: containerWidth,
            duration: 0,
            delay: 500, // Delay before looping again
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    }
  }, [shouldAnimate, textWidth, containerWidth, animatedValue]);

  return (
    <View
      style={styles.container}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      <Animated.Text
        style={[
          style,
          styles.text,
          shouldAnimate && {
            position: "absolute",
            transform: [{ translateX: animatedValue }],
          },
        ]}
        onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
      >
        {text}
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden", // This is crucial to hide the text when it scrolls off-screen
  },
  text: {
    width: "100%",
    textAlign: "center",
  },
});

export default MarqueeText;
