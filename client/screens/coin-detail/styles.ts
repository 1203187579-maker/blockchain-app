import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    headerTopRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: Spacing.sm,
    },
    pairName: {
      fontSize: 18,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    currentPrice: {
      fontSize: 24,
      fontWeight: '700',
    },
    priceUp: {
      color: '#22C55E',
    },
    priceDown: {
      color: '#EF4444',
    },
    priceChangeText: {
      fontSize: 14,
      fontWeight: '500',
    },
    headerActions: {
      flexDirection: 'row',
      gap: Spacing.sm,
    },
    iconButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    statsRow: {
      flexDirection: 'row',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      gap: Spacing.lg,
    },
    statItem: {
      flex: 1,
    },
    statLabel: {
      fontSize: 12,
      color: '#6B7280',
      marginBottom: 4,
    },
    statValue: {
      fontSize: 14,
      fontWeight: '500',
      color: '#FFFFFF',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      marginTop: Spacing.sm,
      color: '#6B7280',
    },
    tradeButtons: {
      flexDirection: 'row',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
      gap: Spacing.md,
    },
    buyButton: {
      flex: 1,
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      backgroundColor: '#F59E0B',
      alignItems: 'center',
    },
    sellButton: {
      flex: 1,
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      backgroundColor: '#EF4444',
      alignItems: 'center',
    },
    tradeButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    // 交易历史区域
    historySection: {
      paddingHorizontal: Spacing.lg,
      paddingBottom: Spacing.xl,
    },
    historyHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: Spacing.md,
    },
    historyTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    historyEmpty: {
      alignItems: 'center',
      paddingVertical: Spacing.xl,
    },
    historyEmptyText: {
      fontSize: 14,
      color: '#6B7280',
      marginTop: Spacing.sm,
    },
    historyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: 'rgba(255,255,255,0.05)',
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.md,
      paddingHorizontal: Spacing.md,
      marginBottom: Spacing.sm,
    },
    historyLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    historyTypeBadge: {
      paddingHorizontal: Spacing.sm,
      paddingVertical: 2,
      borderRadius: 4,
      marginRight: Spacing.sm,
    },
    historyTypeBuy: {
      backgroundColor: 'rgba(34,197,94,0.2)',
    },
    historyTypeSell: {
      backgroundColor: 'rgba(239,68,68,0.2)',
    },
    historyTypeText: {
      fontSize: 12,
      fontWeight: '500',
    },
    historyAmount: {
      fontSize: 14,
      fontWeight: '500',
      color: '#FFFFFF',
    },
    historyRight: {
      alignItems: 'flex-end',
    },
    historyPrice: {
      fontSize: 14,
      fontWeight: '500',
      color: '#FFFFFF',
    },
    historyTime: {
      fontSize: 11,
      color: '#6B7280',
      marginTop: 2,
    },
  });
};
