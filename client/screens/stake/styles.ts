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
    
    // Stats Card
    statsCard: {
      backgroundColor: '#111827',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      marginBottom: Spacing.xl,
    },
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statValue: {
      color: '#F59E0B',
      fontSize: 24,
      fontWeight: '700',
      marginBottom: Spacing.xs,
    },
    statLabel: {
      color: '#6B7280',
      fontSize: 12,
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
      fontSize: 16,
      fontWeight: '600',
    },
    sectionAction: {
      color: '#F59E0B',
      fontSize: 14,
      fontWeight: '500',
    },
    
    // Stake Card
    stakeCard: {
      backgroundColor: '#111827',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    stakeCardTop: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    stakeIconGreen: {
      width: 48,
      height: 48,
      borderRadius: BorderRadius.lg,
      backgroundColor: 'rgba(16,185,129,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    stakeIconBlue: {
      width: 48,
      height: 48,
      borderRadius: BorderRadius.lg,
      backgroundColor: 'rgba(59,130,246,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    stakeInfo: {
      flex: 1,
    },
    stakeTitle: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2,
    },
    stakeDesc: {
      color: '#6B7280',
      fontSize: 12,
    },
    stakeApy: {
      color: '#10B981',
      fontSize: 16,
      fontWeight: '600',
    },
    stakeCardBottom: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: Spacing.md,
      borderTopWidth: 1,
      borderTopColor: 'rgba(255,255,255,0.1)',
    },
    stakeAmount: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '500',
    },
    stakeButton: {
      backgroundColor: '#F59E0B',
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.sm,
      borderRadius: BorderRadius.lg,
    },
    stakeButtonText: {
      color: '#000000',
      fontSize: 12,
      fontWeight: '600',
    },
    
    // Record Card
    recordCard: {
      backgroundColor: '#111827',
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
    recordType: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 2,
    },
    recordDate: {
      color: '#6B7280',
      fontSize: 12,
    },
    recordRight: {
      alignItems: 'flex-end',
    },
    recordAmount: {
      color: '#F59E0B',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2,
    },
    recordReward: {
      color: '#10B981',
      fontSize: 12,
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
    
    // Modal
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.8)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: '#111827',
      borderTopLeftRadius: BorderRadius.xl,
      borderTopRightRadius: BorderRadius.xl,
      padding: Spacing.xl,
      paddingBottom: Spacing['3xl'],
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.xl,
    },
    modalTitle: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '600',
    },
    modalClose: {
      color: '#6B7280',
      fontSize: 24,
    },
    input: {
      backgroundColor: '#1F2937',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.lg,
      color: '#FFFFFF',
      fontSize: 16,
    },
    inputLabel: {
      color: '#9CA3AF',
      fontSize: 12,
      marginBottom: Spacing.sm,
    },
    submitButton: {
      backgroundColor: '#F59E0B',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
    submitButtonText: {
      color: '#000000',
      fontSize: 16,
      fontWeight: '600',
    },
  });
};
