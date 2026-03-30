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
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing["2xl"],
      marginBottom: Spacing.lg,
    },
    filterToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: '#1F2937',
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 20,
    },
    filterToggleText: {
      fontSize: 14,
      color: '#F59E0B',
      fontWeight: '500',
    },
    filterWrap: {
      marginBottom: Spacing.lg,
      paddingHorizontal: Spacing.lg,
    },
    filterRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    filterButton: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 16,
      backgroundColor: '#1F2937',
    },
    filterButtonActive: {
      backgroundColor: '#F59E0B',
    },
    filterButtonText: {
      fontSize: 13,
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
