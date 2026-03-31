import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.6)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: theme.backgroundDefault,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingBottom: Spacing['3xl'],
      maxHeight: '70%',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.xl,
      paddingBottom: Spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.borderLight,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
    },
    closeButton: {
      padding: Spacing.xs,
    },
    closeIcon: {
      fontSize: 24,
      color: theme.textMuted,
    },
    tabContainer: {
      flexDirection: 'row',
      marginHorizontal: Spacing.xl,
      marginTop: Spacing.lg,
      backgroundColor: theme.backgroundTertiary,
      borderRadius: BorderRadius.lg,
      padding: 4,
    },
    tab: {
      flex: 1,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      borderRadius: BorderRadius.md,
    },
    tabActive: {
      backgroundColor: theme.backgroundDefault,
    },
    tabText: {
      fontSize: 15,
      fontWeight: '500',
      color: theme.textMuted,
    },
    tabTextActive: {
      color: theme.textPrimary,
    },
    tabTextBuy: {
      color: '#10B981',
    },
    tabTextSell: {
      color: '#EF4444',
    },
    content: {
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing.xl,
    },
    inputGroup: {
      marginBottom: Spacing.lg,
    },
    inputLabel: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: Spacing.sm,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.backgroundTertiary,
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
    },
    input: {
      flex: 1,
      fontSize: 18,
      fontWeight: '600',
      color: theme.textPrimary,
      padding: 0,
    },
    currencyLabel: {
      fontSize: 16,
      color: theme.textMuted,
      marginLeft: Spacing.sm,
    },
    maxButton: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      backgroundColor: theme.primary,
      borderRadius: BorderRadius.sm,
      marginLeft: Spacing.sm,
    },
    maxButtonText: {
      fontSize: 12,
      color: theme.buttonPrimaryText,
      fontWeight: '600',
    },
    priceInfo: {
      backgroundColor: theme.backgroundTertiary,
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.lg,
    },
    priceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    priceRowLast: {
      marginBottom: 0,
    },
    priceLabel: {
      fontSize: 14,
      color: theme.textMuted,
    },
    priceValue: {
      fontSize: 14,
      color: theme.textPrimary,
      fontWeight: '500',
    },
    priceValueHighlight: {
      color: theme.primary,
    },
    balanceInfo: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    balanceLabel: {
      fontSize: 14,
      color: theme.textMuted,
    },
    balanceValue: {
      fontSize: 14,
      color: theme.textPrimary,
      fontWeight: '600',
    },
    submitButton: {
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
      marginTop: Spacing.sm,
    },
    submitButtonBuy: {
      backgroundColor: '#10B981',
    },
    submitButtonSell: {
      backgroundColor: '#EF4444',
    },
    submitButtonDisabled: {
      backgroundColor: theme.textMuted,
      opacity: 0.5,
    },
    submitButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    errorMessage: {
      fontSize: 13,
      color: theme.error,
      textAlign: 'center',
      marginBottom: Spacing.md,
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    loadingText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
      marginLeft: Spacing.sm,
    },
  });
};
