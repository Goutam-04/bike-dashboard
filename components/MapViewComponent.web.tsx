import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

export default function MapViewComponent() {
  return (
    <View style={styles.container}>
      <FontAwesome5 name="map-marked-alt" size={48} color="#444" />
      <Text style={styles.text}>Map is not available on web</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  text: {
    color: '#888',
    fontSize: 16,
    fontWeight: 'bold',
  },
});