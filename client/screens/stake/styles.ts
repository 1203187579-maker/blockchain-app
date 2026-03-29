import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0A0A0F',
    },
    scrollContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing['2xl'],
      paddingBottom: Spacing['6xl'],
    },
    
    // Stats Card
    statsCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.15)',
      padding: Spacing.xl,
      marginBottom: Spacing['2xl'],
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
      marginBottom: Spacing.xs,
    },
    statLabel: {
      marginBottom: Spacing.xs,
    },
    statDivider: {
      width: 1,
      backgroundColor: 'rgba(0,240,255,0.1)',
      marginHorizontal: Spacing.lg,
    },
    
    // Pending Rewards
    pendingRewards: {
      backgroundColor: 'rgba(0,240,255,0.05)',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.2)',
      padding: Spacing.lg,
      marginBottom: Spacing['2xl'],
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    pendingInfo: {
      flex: 1,
    },
    claimButton: {
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.lg,
      borderRadius: BorderRadius.sm,
    },
    
    // Tab Navigation
    tabNav: {
      flexDirection: 'row',
      marginBottom: Spacing.xl,
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      padding: Spacing.xs,
    },
    tabItem: {
      flex: 1,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      borderRadius: BorderRadius.sm,
    },
    tabItemActive: {
      backgroundColor: 'rgba(0,240,255,0.15)',
    },
    
    // Stake Card
    stakeCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    stakeHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    stakeType: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    stakeTypeIcon: {
      width: 40,
      height: 40,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    stakeInfo: {
      marginBottom: Spacing.md,
    },
    stakeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: Spacing.sm,
    },
    progressBar: {
      height: 4,
      backgroundColor: 'rgba(0,240,255,0.1)',
      borderRadius: 2,
      marginTop: Spacing.md,
    },
    progressFill: {
      height: '100%',
      backgroundColor: '#00F0FF',
      borderRadius: 2,
    },
    
    // Stake Option Card
    stakeOptionCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.xl,
      marginBottom: Spacing.lg,
    },
    stakeOptionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: Spacing.lg,
    },
    rateDisplay: {
      alignItems: 'flex-end',
    },
    rateValue: {
      marginBottom: Spacing.xs,
    },
    stakeButton: {
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
      marginTop: Spacing.lg,
    },
    featuresList: {
      marginTop: Spacing.lg,
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    featureDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#00F0FF',
      marginRight: Spacing.md,
    },
    
    // Section
    section: {
      marginBottom: Spacing['2xl'],
    },
    sectionHeader: {
      marginBottom: Spacing.lg,
    },
    
    // Empty
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing['4xl'],
    },
  });
};
