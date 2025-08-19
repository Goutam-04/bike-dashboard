import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Hides the header at the top
        tabBarStyle: {
          display: 'none', // Hides the tab bar at the bottom
        },
      }}>
      <Tabs.Screen name="index" />
      {/* You can add other screens here if needed, e.g., explore */}
      {/* <Tabs.Screen name="explore" /> */}
    </Tabs>
  );
}