import * as React from 'react';
import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import Constants from 'expo-constants';
import Pad from './components/view/pad.js';

export default function App() {
  return (
    <View style={styles.container}>
      <Pad/>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    borderTopWidth: Constants.statusBarHeight + 8,
    backgroundColor: '#ecf0f1',
    borderWidth: 8,
    borderColor: '#b08968',
  },
});
