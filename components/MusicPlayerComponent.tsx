import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import { Audio, AVPlaybackStatus } from 'expo-av';

type SongAsset = MediaLibrary.Asset;

export default function MusicPlayerComponent() {
  const [assets, setAssets] = useState<SongAsset[]>([]);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [currentSong, setCurrentSong] = useState<SongAsset | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const getAudioFiles = async () => {
    const permission = await MediaLibrary.requestPermissionsAsync();
    
    if (permission.granted) {
      setPermissionGranted(true);
      const media = await MediaLibrary.getAssetsAsync({
        mediaType: MediaLibrary.MediaType.audio,
      });
      setAssets(media.assets);
    } else {
      setPermissionGranted(false);
    }
  };

  useEffect(() => {
    getAudioFiles();

    Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });

    return () => {
      sound?.unloadAsync();
    };
  }, []);

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) {
      return;
    }
    setIsPlaying(status.isPlaying);
    // Auto-play next song when the current one finishes
    if (status.didJustFinish) {
        handleNext();
    }
  };

  const handlePlayPause = async (song: SongAsset) => {
    if (sound && currentSong?.id === song.id) {
      isPlaying ? await sound.pauseAsync() : await sound.playAsync();
      return;
    }

    if (sound) {
      await sound.unloadAsync();
    }

    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: song.uri },
      { shouldPlay: true },
      onPlaybackStatusUpdate
    );

    setSound(newSound);
    setCurrentSong(song);
  };

  // --- NEW FUNCTIONS START ---

  const handleNext = () => {
    if (!currentSong || assets.length === 0) return;

    const currentIndex = assets.findIndex(asset => asset.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % assets.length; // Loop to the start
    const nextSong = assets[nextIndex];
    handlePlayPause(nextSong);
  };

  const handlePrevious = () => {
    if (!currentSong || assets.length === 0) return;

    const currentIndex = assets.findIndex(asset => asset.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + assets.length) % assets.length; // Loop to the end
    const prevSong = assets[prevIndex];
    handlePlayPause(prevSong);
  };

  // --- NEW FUNCTIONS END ---


  const SongItem = ({ item }: { item: SongAsset }) => {
    const isCurrentlyPlaying = item.id === currentSong?.id;
    return (
      <TouchableOpacity onPress={() => handlePlayPause(item)}>
        <View style={styles.songItem}>
          <Ionicons 
            name={isCurrentlyPlaying && isPlaying ? "pause-circle" : "musical-notes"} 
            size={24} 
            color={isCurrentlyPlaying ? "#2ecc71" : "#e91e63"} 
          />
          <Text 
            style={[styles.songTitle, isCurrentlyPlaying && styles.playingSongTitle]} 
            numberOfLines={1}
          >
            {item.filename}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (permissionGranted === null) {
    return <ActivityIndicator size="large" color="#fff" />;
  }

  if (permissionGranted === false) {
    return <Text style={styles.permissionText}>Media permission denied.</Text>;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={assets}
        renderItem={({ item }) => <SongItem item={item} />}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
      />
      <View style={styles.controls}>
        {/* --- UPDATE ONPRESS HANDLERS --- */}
        <TouchableOpacity style={styles.controlButton} onPress={handlePrevious}>
          <Ionicons name="play-skip-back" size={30} color="white" />
        </TouchableOpacity>
        <TouchableOpacity 
            style={[styles.controlButton, styles.mainControlButton]} 
            onPress={() => currentSong && handlePlayPause(currentSong)}
        >
          <Ionicons name={isPlaying ? "pause" : "play"} size={30} color="white" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlButton} onPress={handleNext}>
          <Ionicons name="play-skip-forward" size={30} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionText: {
    color: 'white',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  songTitle: {
    color: 'white',
    fontSize: 15,
    marginLeft: 15,
    flexShrink: 1,
  },
  playingSongTitle: {
    color: '#2ecc71',
    fontWeight: 'bold',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  controlButton: {
    padding: 10,
  },
  mainControlButton: {
    backgroundColor: '#e91e63',
    borderRadius: 50,
    padding: 15,
  },
});