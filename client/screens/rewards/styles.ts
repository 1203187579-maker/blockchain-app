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
      paddingTop: Spacing.lg,
      paddingBottom: Spacing['6xl'],
    },
    
    // Header
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.xl,
    },
    backButton: {
      padding: Spacing.sm,
      marginRight: Spacing.md,
    },
    headerTitle: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: '700',
    },
    
    // Stats Card
    statsCard: {
      backgroundColor: 'rgba(245,158,11,0.08)',
      borderWidth: 1.5,
      borderColor: 'rgba(245,158,11,0.5)',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.xl,
    },
    statsLabel: {
      color: '#9CA3AF',
      fontSize: 12,
      marginBottom: Spacing.xs,
    },
    statsValue: {
      color: '#F59E0B',
      fontSize: 28,
      fontWeight: '700',
    },
    
    // Section Header
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    sectionTitle: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
    },
    
    // Record Card
    recordCard: {
      backgroundColor: 'rgba(255,255,255,0.03)',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.08)',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    recordRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    recordLeft: {
      flex: 1,
    },
    recordLabel: {
      color: '#9CA3AF',
      fontSize: 12,
      marginBottom: 4,
    },
    recordDate: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '500',
    },
    recordRight: {
      alignItems: 'flex-end',
    },
    recordAmount: {
      color: '#F59E0B',
      fontSize: 18,
      fontWeight: '600',
    },
    recordStatus: {
      color: '#10B981',
      fontSize: 11,
      marginTop: 4,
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
    
    // Footer
    footer: {
      paddingVertical: Spacing.lg,
      alignItems: 'center',
    },
    footerText: {
      color: '#6B7280',
      fontSize: 12,
    },
  });
};
