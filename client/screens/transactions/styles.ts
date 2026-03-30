import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    scrollContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing["2xl"],
      paddingBottom: Spacing["5xl"],
    },
    header: {
      marginBottom: Spacing.xl,
    },
    filterScroll: {
      marginBottom: Spacing.xl,
    },
    filterContent: {
      flexDirection: 'row',
      gap: Spacing.sm,
    },
    filterButton: {
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.lg,
      borderRadius: BorderRadius.full,
      backgroundColor: '#1F2937',
      borderWidth: 1,
      borderColor: '#374151',
    },
    filterButtonActive: {
      backgroundColor: '#F59E0B',
      borderColor: '#F59E0B',
    },
    filterButtonText: {
      fontSize: 13,
      color: '#9CA3AF',
      fontWeight: '500',
    },
    filterButtonTextActive: {
      color: '#000000',
      fontWeight: '600',
    },
    listContainer: {
      gap: Spacing.md,
    },
    transactionCard: {
      backgroundColor: '#0D0D0D',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      borderWidth: 1,
      borderColor: '#1F2937',
    },
    transactionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    typeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    typeIconWrap: {
      width: 44,
      height: 44,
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
    typeInfo: {
      gap: 2,
    },
    typeText: {
      fontSize: 15,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    dateText: {
      fontSize: 12,
      color: '#6B7280',
    },
    amountSection: {
      alignItems: 'flex-end',
    },
    amountText: {
      fontSize: 16,
      fontWeight: '700',
    },
    amountPositive: {
      color: '#22C55E',
    },
    amountNegative: {
      color: '#EF4444',
    },
    tokenText: {
      fontSize: 12,
      color: '#9CA3AF',
      marginTop: 2,
    },
    statusBadge: {
      marginTop: Spacing.md,
      paddingTop: Spacing.md,
      borderTopWidth: 1,
      borderTopColor: '#1F2937',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    statusText: {
      fontSize: 12,
      color: '#22C55E',
      fontWeight: '500',
    },
    noteText: {
      fontSize: 12,
      color: '#6B7280',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: Spacing["6xl"],
    },
    emptyIcon: {
      marginBottom: Spacing.lg,
    },
    emptyText: {
      fontSize: 15,
      color: '#6B7280',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: Spacing["6xl"],
    },
  });
};
