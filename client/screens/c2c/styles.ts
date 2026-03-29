import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.lg,
      paddingBottom: Spacing['3xl'],
    },
    tabNav: {
      flexDirection: 'row',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      padding: 4,
      marginBottom: Spacing.lg,
    },
    tabItem: {
      flex: 1,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      borderRadius: BorderRadius.md,
    },
    tabItemActive: {
      backgroundColor: 'rgba(0, 240, 255, 0.15)',
    },
    orderTypeToggle: {
      flexDirection: 'row',
      gap: Spacing.md,
      marginBottom: Spacing.lg,
    },
    orderTypeBtn: {
      flex: 1,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    orderTypeBtnActive: {
      backgroundColor: 'rgba(0, 240, 255, 0.15)',
      borderColor: '#00F0FF',
    },
    orderCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.md,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.1)',
    },
    myOrderCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.md,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.1)',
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
      borderRadius: 18,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    statusBadge: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.md,
    },
    orderInfo: {
      gap: Spacing.sm,
      marginBottom: Spacing.md,
    },
    orderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    orderActions: {
      flexDirection: 'row',
      gap: Spacing.md,
    },
    sellButton: {
      flex: 1,
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing['3xl'],
    },
    formCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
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
      backgroundColor: '#0A0A0F',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      color: theme.textPrimary,
      fontSize: 16,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    inputSuffix: {
      position: 'absolute',
      right: Spacing.lg,
    },
    priceInfo: {
      backgroundColor: 'rgba(0, 240, 255, 0.05)',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.xl,
    },
    submitButton: {
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
  });
};
