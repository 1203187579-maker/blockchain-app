import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.xl,
      paddingBottom: Spacing['3xl'],
    },
    profileHeader: {
      alignItems: 'center',
      paddingVertical: Spacing.xl,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.lg,
      borderWidth: 2,
      borderColor: 'rgba(0, 240, 255, 0.3)',
    },
    nickname: {
      marginBottom: Spacing.xs,
    },
    referralCode: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: Spacing.md,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.sm,
      borderRadius: BorderRadius.lg,
      gap: Spacing.sm,
    },
    copyBtn: {
      width: 28,
      height: 28,
      justifyContent: 'center',
      alignItems: 'center',
    },
    statsGrid: {
      flexDirection: 'row',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      marginBottom: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statDivider: {
      width: 1,
      height: 40,
      backgroundColor: 'rgba(0, 240, 255, 0.2)',
    },
    kycCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      marginBottom: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    kycStatus: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    kycIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
    },
    kycVerified: {
      backgroundColor: 'rgba(0, 255, 136, 0.1)',
    },
    kycPending: {
      backgroundColor: 'rgba(255, 184, 0, 0.1)',
    },
    kycButton: {
      backgroundColor: '#00F0FF',
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
    },
    referralCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      marginBottom: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    referralStats: {
      flexDirection: 'row',
      marginTop: Spacing.lg,
    },
    referralStat: {
      flex: 1,
      alignItems: 'center',
    },
    menuSection: {
      marginTop: Spacing.md,
    },
    menuTitle: {
      marginBottom: Spacing.md,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.sm,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.1)',
    },
    menuIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
    },
    menuContent: {
      flex: 1,
    },
    menuArrow: {
      width: 24,
      height: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    logoutButton: {
      backgroundColor: 'rgba(255, 0, 60, 0.1)',
      borderRadius: BorderRadius.lg,
      paddingVertical: Spacing.lg,
      alignItems: 'center',
      marginTop: Spacing.xl,
      borderWidth: 1,
      borderColor: 'rgba(255, 0, 60, 0.3)',
    },
  });
};
