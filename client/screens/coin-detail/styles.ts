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
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    headerTitle: {
      flex: 1,
    },
    pairName: {
      fontSize: 18,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    pairFullName: {
      fontSize: 12,
      color: '#6B7280',
      marginTop: 2,
    },
    favoriteButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    priceCard: {
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.lg,
    },
    currentPrice: {
      fontSize: 32,
      fontWeight: '700',
    },
    priceUp: {
      color: '#22C55E',
    },
    priceDown: {
      color: '#EF4444',
    },
    animatedChartContainer: {
      marginVertical: 0,
      backgroundColor: '#0A0A0F',
    },
    priceChangeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: Spacing.sm,
      gap: Spacing.sm,
    },
    priceChangeText: {
      fontSize: 16,
      fontWeight: '500',
    },
    statsRow: {
      flexDirection: 'row',
      marginTop: Spacing.md,
      gap: Spacing.xl,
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
    chartContainer: {
      flex: 1,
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
      backgroundColor: '#22C55E',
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
  });
};
