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
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: Spacing.xl,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      color: '#FFFFFF',
      fontSize: 20,
      fontWeight: '700',
    },
    
    // Total Card
    totalCard: {
      backgroundColor: '#F59E0B',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    totalIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: 'rgba(0,0,0,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    totalLabel: {
      color: 'rgba(0,0,0,0.7)',
      marginBottom: Spacing.xs,
    },
    totalValue: {
      color: '#000000',
      fontSize: 36,
      fontWeight: '700',
    },
    
    // Stats Row
    statsRow: {
      flexDirection: 'row',
      backgroundColor: '#1F2937',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.xl,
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
      color: '#9CA3AF',
      fontSize: 12,
    },
    
    // Section
    sectionHeader: {
      marginBottom: Spacing.md,
    },
    sectionTitle: {
      color: '#FFFFFF',
    },
    
    // Reward Item
    rewardItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1F2937',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.sm,
      gap: Spacing.md,
    },
    rewardIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(245,158,11,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    rewardInfo: {
      flex: 1,
    },
    rewardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      marginBottom: 2,
    },
    rewardTitle: {
      color: '#FFFFFF',
    },
    levelBadge: {
      backgroundColor: 'rgba(245,158,11,0.2)',
      paddingHorizontal: Spacing.sm,
      paddingVertical: 2,
      borderRadius: BorderRadius.sm,
    },
    levelText: {
      color: '#F59E0B',
    },
    rewardFrom: {
      color: '#9CA3AF',
      marginBottom: 2,
    },
    rewardDate: {
      color: '#6B7280',
    },
    rewardAmount: {
      color: '#10B981',
    },
    
    // Empty
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing['4xl'],
    },
    emptyText: {
      color: '#9CA3AF',
      marginTop: Spacing.md,
    },
    emptyHint: {
      color: '#6B7280',
      marginTop: Spacing.xs,
    },
    
    // Loading
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
};
