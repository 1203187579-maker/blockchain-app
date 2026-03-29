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
    
    // Profile Header
    profileHeader: {
      alignItems: 'center',
      marginBottom: Spacing['2xl'],
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.lg,
      borderWidth: 2,
      borderColor: 'rgba(0,240,255,0.3)',
    },
    nickname: {
      marginBottom: Spacing.xs,
    },
    referralCode: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(0,240,255,0.05)',
      paddingVertical: Spacing.sm,
      paddingHorizontal: Spacing.lg,
      borderRadius: BorderRadius.sm,
      marginTop: Spacing.sm,
    },
    copyBtn: {
      marginLeft: Spacing.md,
    },
    
    // Stats Grid
    statsGrid: {
      flexDirection: 'row',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.lg,
      marginBottom: Spacing['2xl'],
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statDivider: {
      width: 1,
      backgroundColor: 'rgba(0,240,255,0.1)',
      marginHorizontal: Spacing.md,
    },
    
    // Menu Section
    menuSection: {
      marginBottom: Spacing['2xl'],
    },
    menuTitle: {
      marginBottom: Spacing.md,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#12121A',
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing.lg,
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      marginBottom: Spacing.sm,
    },
    menuIcon: {
      width: 40,
      height: 40,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
    },
    menuContent: {
      flex: 1,
    },
    menuArrow: {},
    
    // KYC Card
    kycCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.xl,
      marginBottom: Spacing['2xl'],
    },
    kycStatus: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    kycIcon: {
      width: 48,
      height: 48,
      borderRadius: BorderRadius.md,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
    },
    kycVerified: {
      backgroundColor: 'rgba(0,255,136,0.15)',
    },
    kycPending: {
      backgroundColor: 'rgba(255,184,0,0.15)',
    },
    kycButton: {
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
      marginTop: Spacing.lg,
    },
    
    // Referral Card
    referralCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.xl,
      marginBottom: Spacing['2xl'],
    },
    referralStats: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: Spacing.lg,
    },
    referralStat: {
      alignItems: 'center',
    },
    
    // Logout Button
    logoutButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#FF003C',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
      marginTop: Spacing['2xl'],
    },
  });
};
