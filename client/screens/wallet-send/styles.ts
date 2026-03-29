import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: Spacing.xl,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: Spacing.lg,
    },
    backBtn: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    section: {
      marginBottom: Spacing.xl,
    },
    tokenSelector: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.sm,
      marginTop: Spacing.md,
    },
    tokenBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    tokenBtnActive: {
      backgroundColor: 'rgba(0, 240, 255, 0.15)',
      borderColor: '#00F0FF',
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      marginTop: Spacing.md,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    input: {
      flex: 1,
      paddingVertical: Spacing.lg,
      paddingHorizontal: Spacing.lg,
      color: theme.textPrimary,
      fontSize: 16,
    },
    scanBtn: {
      width: 48,
      height: 48,
      justifyContent: 'center',
      alignItems: 'center',
    },
    amountHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    amountWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.lg,
      marginTop: Spacing.md,
      paddingHorizontal: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    amountInput: {
      flex: 1,
      paddingVertical: Spacing.lg,
      color: theme.textPrimary,
      fontSize: 32,
      fontWeight: 'bold',
    },
    amountInfo: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: Spacing.sm,
    },
    footer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: Spacing.xl,
      backgroundColor: '#0A0A0F',
      borderTopWidth: 1,
      borderTopColor: 'rgba(0, 240, 255, 0.1)',
    },
    submitBtn: {
      backgroundColor: '#00F0FF',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
    submitBtnDisabled: {
      opacity: 0.6,
    },
  });
};
