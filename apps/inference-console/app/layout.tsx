import type { Metadata } from 'next';
import { uiPalette, uiTokens } from '@hashpass/ui/tokens';
import { Text, View } from 'react-native';
import './globals.css';

export const metadata: Metadata = {
  title: 'Hashpass Inference',
  description: 'Internal Hashpass inference administration. No customer or commercial access.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const palette = uiPalette('light');
  return (
    <html lang="en">
      <body>
        <View
          style={{
            alignItems: 'center',
            paddingHorizontal: uiTokens.space.md,
            paddingVertical: uiTokens.space.sm,
            backgroundColor: palette.raised,
            borderBottomColor: palette.border,
            borderBottomWidth: 1,
          }}
        >
          <Text style={{ color: palette.text, fontSize: uiTokens.type.caption, fontWeight: '700', textAlign: 'center' }}>
            INTERNAL USE ONLY · NOT FOR CUSTOMER OR COMMERCIAL USE
          </Text>
        </View>
        {children}
      </body>
    </html>
  );
}
