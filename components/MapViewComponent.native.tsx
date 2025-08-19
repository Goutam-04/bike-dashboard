import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import MapView, { Marker, Polyline, UrlTile } from 'react-native-maps-osmdroid';
import * as Location from 'expo-location';
import { FontAwesome5 } from '@expo/vector-icons';

type Props = {
  setSpeed: (speed: number) => void;
};

type Coordinate = {
  latitude: number;
  longitude: number;
};

export default function MapViewComponent({ setSpeed }: Props) {
  const [location, setLocation] = useState<Coordinate | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<Coordinate[]>([]);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;
    
    const startWatching = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.error('Permission to access location was denied');
        return;
      }

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000,
          distanceInterval: 1,
        },
        (newLocation) => {
          const { latitude, longitude } = newLocation.coords;
          const speed = newLocation.coords.speed || 0;
          const currentSpeedKmph = Math.round(speed * 3.6);
          
          setLocation({ latitude, longitude });
          setSpeed(currentSpeedKmph > 0 ? currentSpeedKmph : 0);
          setRouteCoordinates((prev) => [...prev, { latitude, longitude }]);

          if (mapRef.current) {
            mapRef.current.animateToRegion({
              latitude,
              longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            });
          }
        }
      );
    };

    startWatching();

    return () => {
      if (subscription) subscription.remove();
    };
  }, [setSpeed]);

  return (
    <View style={styles.container}>
      {location ? (
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <UrlTile
            urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maximumZ={19}
          />
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#3498db"
            strokeWidth={4}
          />
          <Marker coordinate={location}>
            <FontAwesome5 name="motorcycle" size={24} color="#3498db" />
          </Marker>
        </MapView>
      ) : (
        <Text style={{ color: 'white', textAlign: 'center' }}>
          Waiting for location...
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#333',
  },
  map: {
    width: '100%',
    height: '100%',
  },
});