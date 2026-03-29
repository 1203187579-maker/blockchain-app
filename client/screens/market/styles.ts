import { StyleSheet, Platform } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    scrollContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.lg,
      paddingBottom: Spacing['6xl'],
    },
    
    // Header
    header: {
      marginBottom: Spacing.xl,
    },
    headerTitle: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: '700',
    },
    
    // Market Card
    marketCard: {
      backgroundColor: '#111827',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    marketRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    marketLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    marketIcon: {
      width: 48,
      height: 48,
      borderRadius: BorderRadius.full,
      backgroundColor: 'rgba(245,158,11,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    marketInfo: {
      flex: 1,
    },
    marketSymbol: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2,
    },
    marketName: {
      color: '#6B7280',
      fontSize: 12,
    },
    marketRight: {
      alignItems: 'flex-end',
    },
    marketPrice: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 4,
    },
    marketChangeUp: {
      color: '#22C55E',
      fontSize: 14,
      fontWeight: '500',
    },
    marketChangeDown: {
      color: '#EF4444',
      fontSize: 14,
      fontWeight: '500',
    },
    
    // Empty State
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing['4xl'],
    },
    emptyText: {
      color: '#6B7280',
      fontSize: 14,
      marginTop: Spacing.md,
    },
    
    // Loading
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
};
