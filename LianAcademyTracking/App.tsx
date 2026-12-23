import React from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import MapScreen from './src/MapScreen';

export default function App() {
  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#061b2b" />
      <MapScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#061b2b' },
});
