import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.xl,
      paddingTop: Spacing['3xl'],
      paddingBottom: Spacing['2xl'],
      justifyContent: 'center',
    },
    logoContainer: {
      alignItems: 'center',
      marginBottom: Spacing['2xl'],
    },
    logoIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.3)',
    },
    logoText: {
      letterSpacing: 4,
      marginBottom: Spacing.sm,
    },
    formCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    tabContainer: {
      flexDirection: 'row',
      marginBottom: Spacing.xl,
      backgroundColor: '#0A0A0F',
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
      backgroundColor: 'rgba(0, 240, 255, 0.15)',
    },
    inputGroup: {
      gap: Spacing.md,
      marginBottom: Spacing.lg,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#0A0A0F',
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    inputIcon: {
      marginRight: Spacing.md,
    },
    input: {
      flex: 1,
      paddingVertical: Spacing.lg,
      color: theme.textPrimary,
      fontSize: 16,
    },
    errorContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.md,
      paddingHorizontal: Spacing.sm,
    },
    errorText: {
      marginLeft: Spacing.sm,
    },
    submitButton: {
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
      marginTop: Spacing.md,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: Spacing['2xl'],
      gap: Spacing.xs,
    },
  });
};
