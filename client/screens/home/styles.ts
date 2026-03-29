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
    
    // Header Section
    header: {
      marginBottom: Spacing.xl,
    },
    greeting: {
      marginBottom: Spacing.xs,
    },
    totalBalanceLabel: {
      marginBottom: Spacing.sm,
    },
    totalBalance: {
      marginBottom: Spacing.md,
    },
    balanceChange: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    
    // Quick Actions
    quickActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: Spacing['2xl'],
      gap: Spacing.md,
    },
    quickActionBtn: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Spacing.lg,
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.15)',
    },
    quickActionIcon: {
      width: 44,
      height: 44,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    quickActionText: {
      marginTop: Spacing.xs,
    },
    
    // Assets Section
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    
    // Asset Card
    assetCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    assetMain: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    assetIcon: {
      width: 44,
      height: 44,
      borderRadius: BorderRadius.lg,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
    },
    assetInfo: {
      flex: 1,
    },
    assetSymbol: {
      marginBottom: 2,
    },
    assetName: {},
    assetBalance: {
      alignItems: 'flex-end',
    },
    assetAmount: {
      marginBottom: 2,
    },
    assetValue: {},
    assetChange: {
      marginTop: Spacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    
    // Market Section
    marketCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    marketRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    marketInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    marketIcon: {
      width: 36,
      height: 36,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    marketPrice: {
      alignItems: 'flex-end',
    },
    
    // Divider
    divider: {
      height: 1,
      backgroundColor: 'rgba(0,240,255,0.1)',
      marginVertical: Spacing['2xl'],
    },
    
    // Empty State
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing['4xl'],
    },
    emptyIcon: {
      marginBottom: Spacing.lg,
    },
    createWalletBtn: {
      backgroundColor: '#00F0FF',
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      marginTop: Spacing.xl,
    },
    
    // Button
    primaryButton: {
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing['2xl'],
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
    },
    secondaryButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing['2xl'],
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
    },
  });
};
