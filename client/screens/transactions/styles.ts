import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    scrollContent: {
      paddingBottom: Spacing["5xl"],
    },
    header: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing["2xl"],
      marginBottom: Spacing.lg,
    },
    filterWrap: {
      marginBottom: Spacing.lg,
    },
    filterScroll: {
      paddingLeft: Spacing.lg,
    },
    filterContent: {
      paddingRight: Spacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
    },
    filterButton: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 20,
      backgroundColor: '#1F2937',
      marginRight: 8,
    },
    filterButtonActive: {
      backgroundColor: '#F59E0B',
    },
    filterButtonText: {
      fontSize: 14,
      color: '#9CA3AF',
    },
    filterButtonTextActive: {
      color: '#000000',
      fontWeight: '600',
    },
    listContainer: {
      paddingHorizontal: Spacing.lg,
      gap: 12,
    },
    transactionCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#0A0A0A',
      paddingVertical: 16,
      paddingHorizontal: 16,
      borderRadius: 16,
      gap: 12,
    },
    iconWrap: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconGreen: {
      backgroundColor: 'rgba(34, 197, 94, 0.15)',
    },
    iconRed: {
      backgroundColor: 'rgba(239, 68, 68, 0.15)',
    },
    iconPurple: {
      backgroundColor: 'rgba(168, 85, 247, 0.15)',
    },
    iconBlue: {
      backgroundColor: 'rgba(59, 130, 246, 0.15)',
    },
    contentSection: {
      flex: 1,
    },
    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    typeText: {
      fontSize: 15,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    amountText: {
      fontSize: 16,
      fontWeight: '700',
    },
    amountGreen: {
      color: '#22C55E',
    },
    amountRed: {
      color: '#EF4444',
    },
    bottomRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    dateText: {
      fontSize: 13,
      color: '#6B7280',
    },
    tokenText: {
      fontSize: 13,
      color: '#9CA3AF',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: 100,
    },
    emptyIcon: {
      marginBottom: 16,
      opacity: 0.5,
    },
    emptyText: {
      fontSize: 15,
      color: '#6B7280',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: 100,
    },
  });
};
