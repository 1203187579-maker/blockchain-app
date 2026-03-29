import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0A0A0F',
    },
    scrollContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing['2xl'],
      paddingBottom: Spacing['6xl'],
    },
    
    header: {
      marginBottom: Spacing['2xl'],
    },
    
    // Wallet Card
    walletCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.15)',
      padding: Spacing.xl,
      marginBottom: Spacing.lg,
    },
    walletHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    walletIcon: {
      width: 48,
      height: 48,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
    },
    walletAddress: {
      fontFamily: 'monospace',
    },
    copyBtn: {
      padding: Spacing.sm,
    },
    
    // Actions
    actions: {
      flexDirection: 'row',
      gap: Spacing.md,
      marginTop: Spacing.lg,
    },
    actionBtn: {
      flex: 1,
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
    },
    secondaryBtn: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#00F0FF',
    },
    
    // Section
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    
    // Asset Item
    assetItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    assetIcon: {
      width: 44,
      height: 44,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
    },
    assetInfo: {
      flex: 1,
    },
    assetBalance: {
      alignItems: 'flex-end',
    },
    
    // Empty
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing['4xl'],
    },
    emptyIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.xl,
    },
  });
};
