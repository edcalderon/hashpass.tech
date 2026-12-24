import React from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '../lib/vector-icons';

interface ExternalStatusPreviewProps {
  url: string;
}

export default function ExternalStatusPreview({ url }: ExternalStatusPreviewProps) {
  const { useTheme } = require('../hooks/useTheme') as typeof import('../hooks/useTheme');
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const openExternalPage = () => {
    Linking.openURL(url).catch((error) => {
      console.warn('Failed to open external status page:', error);
    });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>HASHPASS Public Status</Text>
          <Text style={styles.subtitle}>
            Check live availability for HASHPASS services on the public status page.
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.openButton]}
            onPress={openExternalPage}
            activeOpacity={0.8}
            accessibilityRole="link"
          >
            <MaterialIcons name="open-in-new" size={16} color={colors.primary} />
            <Text style={styles.actionButtonText}>Open status page</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.collapsedBody}>
        <Text style={styles.bodyText}>The public status page shows current service availability.</Text>
        <Text style={styles.noteText}>It opens separately while the status server keeps frame protection enabled.</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerLabel}>Public URL</Text>
        <TouchableOpacity
          style={styles.footerLink}
          onPress={openExternalPage}
          activeOpacity={0.8}
          accessibilityRole="link"
        >
          <Text style={styles.footerLinkText}>status.hashpass.tech</Text>
          <MaterialIcons name="open-in-new" size={14} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const getStyles = (colors: any) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.background.paper,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.divider,
      gap: 14,
    },
    header: {
      gap: 12,
    },
    headerText: {
      gap: 4,
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.text.primary,
    },
    subtitle: {
      fontSize: 13,
      lineHeight: 18,
      color: colors.text.secondary,
    },
    headerActions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.primary,
      backgroundColor: colors.background.default,
    },
    openButton: {
      borderColor: colors.divider,
    },
    actionButtonText: {
      fontSize: 12,
      fontWeight: '700',
      color: colors.primary,
    },
    collapsedBody: {
      gap: 8,
      paddingVertical: 4,
    },
    bodyText: {
      fontSize: 14,
      lineHeight: 20,
      color: colors.text.primary,
    },
    noteText: {
      fontSize: 12,
      lineHeight: 18,
      color: colors.text.secondary,
    },
    footer: {
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.divider,
      gap: 8,
    },
    footerLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: colors.text.secondary,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    footerLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
    },
    footerLinkText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.primary,
      textDecorationLine: 'underline',
    },
  });
