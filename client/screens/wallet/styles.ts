import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.xl,
      paddingBottom: Spacing['3xl'],
    },
    header: {
      paddingVertical: Spacing.xl,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: Spacing.xl,
    },
    emptyIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.xl,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.3)',
    },
    walletCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
      marginBottom: Spacing.xl,
    },
    walletHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.xl,
    },
    walletIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
    },
    walletAddress: {
      fontFamily: 'monospace',
      fontSize: 12,
    },
    copyBtn: {
      width: 44,
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      borderRadius: BorderRadius.lg,
    },
    actions: {
      flexDirection: 'row',
      gap: Spacing.md,
    },
    actionBtn: {
      flex: 1,
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
    secondaryBtn: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#00F0FF',
    },
    sectionHeader: {
      marginBottom: Spacing.lg,
    },
    assetItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.sm,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.1)',
    },
    assetIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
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
    emptyAssets: {
      alignItems: 'center',
      paddingVertical: Spacing['2xl'],
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      width: '90%',
      maxWidth: 400,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.3)',
    },
    modalInput: {
      backgroundColor: '#0A0A0F',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      color: theme.textPrimary,
      fontSize: 16,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
      marginBottom: Spacing.lg,
    },
    modalActions: {
      flexDirection: 'row',
      gap: Spacing.md,
    },
    modalCancelBtn: {
      flex: 1,
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
      backgroundColor: '#1A1A2E',
    },
    modalConfirmBtn: {
      flex: 1,
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
  });
};
