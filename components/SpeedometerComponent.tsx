import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import * as Battery from 'expo-battery';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCurrentTime } from '../hooks/useCurrentTime';

type Props = {
  speed: number;
};

// Helper function to create an SVG arc path
const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
};

const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
};

export default function SpeedometerComponent({ speed }: Props) {
  const { timeString } = useCurrentTime();
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);

  useEffect(() => {
    const getBatteryLevel = async () => {
      const level = await Battery.getBatteryLevelAsync();
      setBatteryLevel(Math.round(level * 100));
    };
    getBatteryLevel();
    const subscription = Battery.addBatteryLevelListener(({ batteryLevel }) => {
      setBatteryLevel(Math.round(batteryLevel * 100));
    });
    return () => subscription.remove();
  }, []);

  const MAX_SPEED = 200;
  // Map speed 0-200 to angle -135 to 135 degrees (total 270 degrees)
  const angle = Math.min(speed, MAX_SPEED) / MAX_SPEED * 270 - 135;

  return (
    <View style={styles.container}>
      <View style={styles.topInfo}>
        <Text style={styles.speedText}>{speed} kmph</Text>
        <MaterialCommunityIcons name="cog" size={24} color="white" />
      </View>
      <View style={styles.timeInfo}>
        <Text style={styles.timeText}>{timeString}</Text>
        <View style={styles.dateContainer}>
          <Text style={styles.dateText}>{batteryLevel}%</Text>
          <MaterialCommunityIcons name="battery" size={16} color="#2ecc71" />
        </View>
        <Text style={styles.dateText}>Saturday 10/05/2024</Text>
      </View>

      <View style={styles.gaugeContainer}>
        <Svg height="100%" width="100%" viewBox="0 0 200 120">
          {/* Gauge Background Arcs */}
          <Path d={describeArc(100, 100, 80, -135, 0)} stroke="#2ecc71" strokeWidth="15" fill="none" />
          <Path d={describeArc(100, 100, 80, 0, 67.5)} stroke="#f1c40f" strokeWidth="15" fill="none" />
          <Path d={describeArc(100, 100, 80, 67.5, 135)} stroke="#e74c3c" strokeWidth="15" fill="none" />
          
          {/* Needle */}
          <Path
            d="M 100 100 L 100 30"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            transform={`rotate(${angle}, 100, 100)`}
          />
          <Circle cx="100" cy="100" r="10" fill="#1a1a1a" />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topInfo: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#2c2c2c',
    borderRadius: 8,
  },
  speedText: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },
  timeInfo: {
    alignItems: 'center',
    marginVertical: 10,
  },
  timeText: {
    color: 'white',
    fontSize: 28,
    fontWeight: '600',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dateText: {
    color: '#2ecc71',
    fontSize: 16,
    marginTop: 4,
  },
  gaugeContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});