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
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    createBtn: {
      backgroundColor: '#00F0FF',
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      marginTop: Spacing.xl,
    },
    qrContainer: {
      alignItems: 'center',
      paddingVertical: Spacing['2xl'],
    },
    qrPlaceholder: {
      width: 200,
      height: 200,
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      borderRadius: BorderRadius.xl,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: 'rgba(0, 240, 255, 0.3)',
    },
    addressCard: {
      backgroundColor: '#12121A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
      marginBottom: Spacing.lg,
    },
    addressRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: Spacing.md,
    },
    addressText: {
      flex: 1,
      fontFamily: 'monospace',
      fontSize: 14,
    },
    copyBtn: {
      width: 44,
      height: 44,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 240, 255, 0.1)',
      borderRadius: BorderRadius.lg,
      marginLeft: Spacing.md,
    },
    tipsCard: {
      backgroundColor: 'rgba(0, 240, 255, 0.05)',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0, 240, 255, 0.2)',
    },
    tipHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    tipText: {
      lineHeight: 22,
    },
  });
};
