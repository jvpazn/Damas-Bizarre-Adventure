import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Text, View, useColorScheme } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// gerado por `npm run embed` (CommonJS: sempre { html: "<string>" })
const { html } = require('./gameHtml');

export default function App() {
  const system = useColorScheme();
  const [theme, setTheme] = useState('auto'); // 'auto' | 'dark' | 'light' (vem do botão dentro do jogo)
  const dark = theme === 'dark' || (theme === 'auto' && system === 'dark');
  const bg = dark ? '#1e1e1e' : '#f4efe6';

  if (typeof html !== 'string' || html.length < 1000) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
        <Text>HTML inválido (tipo: {typeof html}). Cole seu jogo em game.html e rode "npm run embed".</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
        <WebView
          originWhitelist={['*']}
          source={{ html: String(html), baseUrl: 'https://localhost/' }}
          style={{ flex: 1, backgroundColor: bg }}
          javaScriptEnabled
          domStorageEnabled
          bounces={false}
          overScrollMode="never"
          setSupportMultipleWindows={false}
          onMessage={e => {
            try { const m = JSON.parse(e.nativeEvent.data); if (m.theme) setTheme(m.theme); } catch (_) {}
          }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}