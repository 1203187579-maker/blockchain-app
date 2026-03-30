import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.backgroundRoot,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.xl,
      paddingBottom: Spacing['5xl'],
    },
    header: {
      marginBottom: Spacing.xl,
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    filterContainer: {
      flexDirection: 'row',
      marginBottom: Spacing.lg,
      gap: Spacing.sm,
    },
    filterButton: {
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.lg,
      borderRadius: BorderRadius.full,
      backgroundColor: theme.backgroundTertiary,
    },
    filterButtonActive: {
      backgroundColor: theme.primary,
    },
    filterButtonText: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    filterButtonTextActive: {
      color: theme.buttonPrimaryText,
      fontWeight: '600',
    },
    listContainer: {
      gap: Spacing.md,
    },
    transactionCard: {
      backgroundColor: theme.backgroundDefault,
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      borderWidth: 1,
      borderColor: theme.border,
    },
    transactionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    typeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    typeIcon: {
      width: 36,
      height: 36,
      borderRadius: BorderRadius.md,
      justifyContent: 'center',
      alignItems: 'center',
    },
    typeIconDeposit: {
      backgroundColor: 'rgba(34, 197, 94, 0.15)',
    },
    typeIconWithdraw: {
      backgroundColor: 'rgba(239, 68, 68, 0.15)',
    },
    typeIconTransfer: {
      backgroundColor: 'rgba(59, 130, 246, 0.15)',
    },
    typeIconStake: {
      backgroundColor: 'rgba(168, 85, 247, 0.15)',
    },
    typeIconReward: {
      backgroundColor: 'rgba(16, 185, 129, 0.15)',
    },
    typeIconDefault: {
      backgroundColor: 'rgba(107, 114, 128, 0.15)',
    },
    typeText: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    amountText: {
      fontSize: 16,
      fontWeight: '700',
    },
    amountPositive: {
      color: theme.success,
    },
    amountNegative: {
      color: theme.error,
    },
    transactionBody: {
      marginTop: Spacing.sm,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: Spacing.xs,
    },
    detailLabel: {
      fontSize: 13,
      color: theme.textMuted,
    },
    detailValue: {
      fontSize: 13,
      color: theme.textSecondary,
    },
    statusBadge: {
      paddingHorizontal: Spacing.sm,
      paddingVertical: 2,
      borderRadius: BorderRadius.xs,
      backgroundColor: 'rgba(34, 197, 94, 0.15)',
    },
    statusText: {
      fontSize: 11,
      color: theme.success,
      fontWeight: '500',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: Spacing['6xl'],
    },
    emptyIcon: {
      marginBottom: Spacing.lg,
    },
    emptyText: {
      fontSize: 15,
      color: theme.textMuted,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: Spacing['6xl'],
    },
  });
};
