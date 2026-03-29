import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.xl,
      paddingBottom: Spacing['3xl'],
    },
    statsCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      marginBottom: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statDivider: {
      width: 1,
      height: 40,
      backgroundColor: 'rgba(0, 240, 255, 0.2)',
    },
    statValue: {
      marginBottom: Spacing.xs,
    },
    statLabel: {
      letterSpacing: 1,
    },
    pendingRewards: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.3)',
    },
    pendingInfo: {
      flex: 1,
    },
    claimButton: {
      backgroundColor: '#00F0FF',
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
    },
    tabNav: {
      flexDirection: 'row',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      padding: 4,
      marginBottom: Spacing.lg,
    },
    tabItem: {
      flex: 1,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      borderRadius: BorderRadius.md,
    },
    tabItemActive: {
      backgroundColor: 'rgba(0, 240, 255, 0.15)',
    },
    section: {
      gap: Spacing.md,
    },
    stakeCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.1)',
    },
    stakeHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    stakeType: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    stakeTypeIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    stakeInfo: {
      gap: Spacing.sm,
    },
    stakeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    redeemBtn: {
      marginTop: Spacing.md,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.3)',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing['3xl'],
    },
    stakeOptionCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    stakeOptionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: Spacing.lg,
    },
    rateDisplay: {
      alignItems: 'flex-end',
    },
    rateValue: {
      marginBottom: Spacing.xs,
    },
    stakeButton: {
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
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
      marginTop: Spacing.sm,
      marginBottom: Spacing.lg,
    },
    modalInfo: {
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
