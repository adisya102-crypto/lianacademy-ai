import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapLibreGL from '@maplibre/maplibre-react-native';

// DEMO ONLY: replace with a licensed, maintained nautical chart source.
// This style is not an ENC and must never be used for vessel navigation.
const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

export default function MapScreen() {
  return (
    <View style={styles.container}>
      <MapLibreGL.MapView
        style={styles.map}
        styleURL={STYLE_URL}
        logoEnabled
        compassEnabled
        attributionEnabled
      >
        <MapLibreGL.Camera
          zoomLevel={2}
          centerCoordinate={[118, -2]}
          animationMode="flyTo"
          animationDuration={0}
        />
      </MapLibreGL.MapView>

      <View pointerEvents="none" style={styles.header}>
        <Text style={styles.title}>LIAN ACADEMY TRACKING</Text>
        <Text style={styles.subtitle}>World map • Prototype</Text>
      </View>

      <View pointerEvents="none" style={styles.notice}>
        <Text style={styles.noticeTitle}>MODE DEMO</Text>
        <Text style={styles.noticeText}>
          Bukan peta laut resmi. Jangan gunakan untuk navigasi atau keputusan keselamatan.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  header: {
    position: 'absolute', top: 12, left: 12, right: 12,
    backgroundColor: 'rgba(4, 25, 42, 0.88)', padding: 12, borderRadius: 10,
  },
  title: { color: '#fff', fontSize: 15, fontWeight: '800', letterSpacing: 1 },
  subtitle: { color: '#b9d8e8', fontSize: 12, marginTop: 3 },
  notice: {
    position: 'absolute', bottom: 18, left: 12, right: 12,
    backgroundColor: 'rgba(110, 48, 12, 0.94)', padding: 11, borderRadius: 9,
  },
  noticeTitle: { color: '#fff', fontSize: 11, fontWeight: '800' },
  noticeText: { color: '#fff', fontSize: 12, marginTop: 3 },
});
