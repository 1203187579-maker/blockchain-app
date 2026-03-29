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
    
    // Order Type Toggle
    orderTypeToggle: {
      flexDirection: 'row',
      marginBottom: Spacing.lg,
      gap: Spacing.md,
    },
    orderTypeBtn: {
      flex: 1,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      borderRadius: BorderRadius.sm,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.2)',
    },
    orderTypeBtnActive: {
      backgroundColor: 'rgba(0,240,255,0.15)',
      borderColor: '#00F0FF',
    },
    
    // Order Card
    orderCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    orderHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    orderUser: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    orderAvatar: {
      width: 36,
      height: 36,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(0,240,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    orderInfo: {
      marginBottom: Spacing.md,
    },
    orderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: Spacing.sm,
    },
    orderActions: {
      flexDirection: 'row',
      gap: Spacing.md,
      marginTop: Spacing.md,
    },
    sellButton: {
      flex: 1,
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
    },
    cancelButton: {
      flex: 1,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#FF003C',
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
    },
    
    // My Order Card
    myOrderCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    statusBadge: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.sm,
    },
    statusPending: {
      backgroundColor: 'rgba(255,184,0,0.15)',
    },
    statusPaid: {
      backgroundColor: 'rgba(0,240,255,0.15)',
    },
    statusCompleted: {
      backgroundColor: 'rgba(0,255,136,0.15)',
    },
    statusCancelled: {
      backgroundColor: 'rgba(255,0,60,0.15)',
    },
    
    // Create Order Form
    formCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.md,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      padding: Spacing.xl,
      marginBottom: Spacing.xl,
    },
    formTitle: {
      marginBottom: Spacing.xl,
    },
    inputGroup: {
      marginBottom: Spacing.lg,
    },
    inputLabel: {
      marginBottom: Spacing.sm,
    },
    input: {
      backgroundColor: '#1A1A24',
      borderRadius: BorderRadius.sm,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.15)',
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing.lg,
      color: '#EAEAEA',
      fontSize: 16,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    inputSuffix: {
      marginLeft: Spacing.md,
    },
    priceInfo: {
      backgroundColor: 'rgba(0,240,255,0.05)',
      borderRadius: BorderRadius.sm,
      padding: Spacing.lg,
      marginTop: Spacing.md,
    },
    submitButton: {
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.sm,
      alignItems: 'center',
      marginTop: Spacing.xl,
    },
    
    // Section
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    
    // Empty
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing['4xl'],
    },
  });
};
