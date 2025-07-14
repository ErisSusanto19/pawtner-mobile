import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  I18nManager,
} from "react-native";
import { colors } from "../../constants/colors";

const PADDING = 4;

const SegmentedControl = ({ segments, activeSegment, onChange }) => {
  const activeIndex = segments.findIndex(s => s.value === activeSegment);
  const animation = useRef(new Animated.Value(0)).current;
  const [containerWidth, setContainerWidth] = useState(0);

  const segmentWidth =
    containerWidth > 0 ? (containerWidth - PADDING * 2) / segments.length : 0;

  useEffect(() => {
    if (segmentWidth > 0 && activeIndex !== -1) {
      const toValue = I18nManager.isRTL
        ? -(activeIndex * segmentWidth)
        : activeIndex * segmentWidth;

      Animated.spring(animation, {
        toValue: toValue + PADDING,
        useNativeDriver: false,
        stiffness: 150,
        damping: 20,
        mass: 1,
      }).start();
    }
  }, [segmentWidth, activeIndex, animation]);

  const handlePress = (index) => {
    const segment = segments[index];
    if (segment.disabled) return;
    onChange(segment.value);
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
      {segmentWidth > 0 && activeIndex !== -1 && (
        <Animated.View style={[styles.slider, sliderStyle]} />
      )}

      {segments.map((segment, index) => (
        <TouchableOpacity
          key={`${segment.value}-${index}`}
          style={styles.segmentButton}
          onPress={() => handlePress(index)}
          activeOpacity={segment.disabled ? 1 : 0.7}
          disabled={segment.disabled}
        >
          <Text
            style={[
              styles.segmentText,
              activeIndex === index ? styles.activeText : styles.inactiveText,
              segment.disabled && styles.disabledText,
            ]}
          >
            {segment.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.buttonSecondaryBg,
    borderRadius: 12,
    height: 44,
    padding: PADDING,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.inputBorder
  },
  slider: {
    position: "absolute",
    top: PADDING,
    height: "100%",
    backgroundColor: colors.appBackground,
    borderRadius: 8,
    borderColor: colors.inputBorder,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  segmentButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  segmentText: {
    fontSize: 15,
    fontFamily: "Nunito_600SemiBold",
  },
  activeText: {
    color: colors.textPrimary,
  },
  inactiveText: {
    color: colors.textSecondary,
  },
  disabledText: {
    color: colors.textSecondary,
    opacity: 0.5,
  },
});

export default SegmentedControl;
