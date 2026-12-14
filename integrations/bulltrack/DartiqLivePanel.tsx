// SPDX-License-Identifier: AGPL-3.0-or-later
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { useGameStore } from '../../application/stores/gameStore';
import { dartiqLiveHtml } from './dartiqLiveHtml';

const source = { html: dartiqLiveHtml };
export const DartiqLivePanel = () => {
  const view = useRef<WebView>(null);
  const latest = useRef('');
  const currentThrows = useGameStore(s => s.currentThrows);
  const roundId = useGameStore(s => s.roundId);
  const status = useGameStore(s => s.status);
  const completed = useGameStore(s => s.completedRounds);
  const captureReady = useGameStore(s => s.captureReady);
  const realError = useGameStore(s => s.errorMessage);
  const send = () => {
    if (latest.current) view.current?.injectJavaScript(latest.current);
  };
  useEffect(() => {
    const snapshot = {
      version: 1, engine: 'bulltrack-native', roundId, status, captureReady,
      error: realError ?? null, confirmedVisits: completed.length,
      darts: currentThrows.slice(0, 3).map(d => ({
        id: d.id, label: d.label, score: d.score, ring: d.ring,
        pointNorm: d.pointNorm, needsCheck: !!d.needsCheck, placedByHand: !!d.placedByHand,
      })),
      receivedAt: Date.now(),
    };
    latest.current = 'window.dartiqReceiveBullTrack && window.dartiqReceiveBullTrack(' +
      JSON.stringify(JSON.stringify(snapshot)) + ');true;';
    send();
  }, [currentThrows, roundId, status, captureReady, completed, realError]);
  return (
    <View style={styles.container}>
      <WebView ref={view} source={source} originWhitelist={['*']}
        onLoadEnd={send} javaScriptEnabled scrollEnabled={false}
        onShouldStartLoadWithRequest={r => r.url === 'about:blank' || r.url.startsWith('data:text/html')}
        allowFileAccess={false} allowUniversalAccessFromFileURLs={false}
        mixedContentMode="never" style={styles.web} />
    </View>
  );
};
const styles = StyleSheet.create({
  container: { height: 194, backgroundColor: '#020712', borderRadius: 12, overflow: 'hidden' },
  web: { flex: 1, backgroundColor: '#020712' },
});
