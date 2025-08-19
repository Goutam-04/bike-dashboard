import React, { useState, useEffect } from 'react';
import { StyleSheet, View, SafeAreaView, StatusBar, Text } from 'react-native';
// --- STEP 1: Make sure to import your MapViewComponent ---
import MapViewComponent from '../../components/MapViewComponent';
import SpeedometerComponent from '../../components/SpeedometerComponent';
import MusicPlayerComponent from '../../components/MusicPlayerComponent';
import * as Location from 'expo-location';

export default function DashboardScreen() {
  const [speed, setSpeed] = useState(0);
  const [locationError, setLocationError] = useState<string | null>(null);

  // This logic correctly stays in the main screen
  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;
    const startWatching = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Permission to access location was denied');
        return;
      }
      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000,
          distanceInterval: 1,
        },
        (newLocation) => {
          const currentSpeedKmph = Math.round((newLocation.coords.speed || 0) * 3.6);
          setSpeed(currentSpeedKmph);
          setLocationError(null);
        }
      );
    };
    startWatching();
    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        {/* --- STEP 2: Replace the placeholder with the real component --- */}
        <View style={[styles.column, styles.mapColumn]}>
          <MapViewComponent setSpeed={setSpeed} />
        </View>

        <View style={[styles.column, styles.speedoColumn]}>
          <SpeedometerComponent speed={speed} />
          {locationError && <Text style={styles.errorText}>{locationError}</Text>}
        </View>

        <View style={[styles.column, styles.musicColumn]}>
          <MusicPlayerComponent />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#0d0d0d',
    padding: 8,
    gap: 8,
  },
  column: {
    height: '100%',
    borderRadius: 12,
    backgroundColor: '#1a1a1a',
    padding: 10,
  },
  mapColumn: {
    flex: 3,
    // We no longer need the placeholder styles here
  },
  speedoColumn: {
    flex: 4,
  },
  musicColumn: {
    flex: 3,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 10,
  }
});