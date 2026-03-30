import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      backgroundColor: '#0A0A0F',
      paddingBottom: 100,
    },
    
    // ===== Hero Header =====
    heroHeader: {
      backgroundColor: '#12121A',
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.15)',
      marginHorizontal: Spacing.lg,
      marginTop: Spacing.xl,
      borderRadius: 8,
      padding: Spacing.xl,
    },
    heroLabel: {
      color: '#555570',
      fontSize: 11,
      letterSpacing: 3,
      textTransform: 'uppercase',
      fontWeight: '600',
    },
    heroTitle: {
      color: '#EAEAEA',
      fontSize: 24,
      fontWeight: '700',
      marginTop: 8,
    },
    heroGradient: {
      height: 2,
      borderRadius: 1,
      marginTop: Spacing.lg,
      width: 80,
    },
    
    // ===== Empty State =====
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: Spacing.xl,
      backgroundColor: '#0A0A0F',
    },
    emptyIcon: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: '#12121A',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.xl,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.3)',
      shadowColor: '#00F0FF',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 16,
      elevation: 4,
    },
    
    // ===== Wallet Card =====
    walletCard: {
      backgroundColor: '#12121A',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.12)',
      marginHorizontal: Spacing.lg,
      marginTop: Spacing.lg,
      padding: Spacing.xl,
      shadowColor: '#00F0FF',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 2,
    },
    walletHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    walletIconContainer: {
      width: 56,
      height: 56,
      borderRadius: 8,
      backgroundColor: 'rgba(0,240,255,0.08)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.2)',
    },
    walletInfo: {
      flex: 1,
    },
    walletLabel: {
      fontSize: 11,
      letterSpacing: 2,
      textTransform: 'uppercase',
      color: '#555570',
      fontWeight: '600',
    },
    walletAddress: {
      fontFamily: 'monospace',
      fontSize: 12,
      color: '#00F0FF',
      marginTop: 4,
    },
    walletBalance: {
      fontSize: 28,
      fontFamily: 'monospace',
      fontWeight: '700',
      color: '#00F0FF',
      marginTop: Spacing.md,
    },
    walletBalanceUsd: {
      fontSize: 14,
      color: '#555570',
      marginTop: 2,
    },
    copyBtn: {
      width: 44,
      height: 44,
      borderRadius: 8,
      backgroundColor: 'rgba(0,240,255,0.08)',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.2)',
    },
    
    // ===== Action Buttons =====
    actionButtons: {
      flexDirection: 'row',
      gap: Spacing.md,
      marginTop: Spacing.xl,
    },
    actionBtn: {
      flex: 1,
      borderRadius: 6,
      paddingVertical: 14,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#00F0FF',
      shadowColor: '#00F0FF',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 4,
    },
    actionBtnText: {
      color: '#00F0FF',
      fontSize: 13,
      fontWeight: '700',
      letterSpacing: 2,
      textTransform: 'uppercase',
    },
    primaryActionBtn: {
      flex: 1,
      borderRadius: 6,
      paddingVertical: 14,
      alignItems: 'center',
    },
    primaryActionBtnText: {
      color: '#0A0A0F',
      fontSize: 13,
      fontWeight: '800',
      letterSpacing: 2,
      textTransform: 'uppercase',
    },
    
    // ===== Section Header =====
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginHorizontal: Spacing.lg,
      marginTop: Spacing['2xl'],
      marginBottom: Spacing.md,
    },
    sectionTitle: {
      fontSize: 11,
      letterSpacing: 2,
      textTransform: 'uppercase',
      color: '#555570',
      fontWeight: '600',
    },
    
    // ===== Divider =====
    divider: {
      height: 1,
      marginHorizontal: Spacing.lg,
      marginVertical: Spacing.lg,
    },
    
    // ===== Asset Item =====
    assetItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#12121A',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.1)',
      marginHorizontal: Spacing.lg,
      marginBottom: Spacing.sm,
      padding: Spacing.lg,
    },
    assetIcon: {
      width: 48,
      height: 48,
      borderRadius: 8,
      backgroundColor: 'rgba(0,240,255,0.08)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.15)',
    },
    assetInfo: {
      flex: 1,
    },
    assetSymbol: {
      fontSize: 16,
      fontWeight: '700',
      color: '#EAEAEA',
    },
    assetName: {
      fontSize: 12,
      color: '#555570',
      marginTop: 2,
    },
    assetBalance: {
      alignItems: 'flex-end',
    },
    assetAmount: {
      fontSize: 18,
      fontFamily: 'monospace',
      fontWeight: '700',
      color: '#00F0FF',
    },
    assetValue: {
      fontSize: 12,
      color: '#555570',
      marginTop: 2,
    },
    emptyAssets: {
      alignItems: 'center',
      paddingVertical: Spacing['2xl'],
      backgroundColor: '#12121A',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.1)',
      marginHorizontal: Spacing.lg,
    },
    
    // ===== Management Card =====
    managementCard: {
      backgroundColor: '#12121A',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.1)',
      marginHorizontal: Spacing.lg,
      overflow: 'hidden',
    },
    managementItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: Spacing.lg,
    },
    managementIcon: {
      width: 44,
      height: 44,
      borderRadius: 8,
      backgroundColor: 'rgba(0,240,255,0.08)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.15)',
    },
    managementInfo: {
      flex: 1,
    },
    managementTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: '#EAEAEA',
    },
    managementDesc: {
      fontSize: 12,
      color: '#555570',
      marginTop: 2,
    },
    managementDivider: {
      height: 1,
      backgroundColor: 'rgba(0,240,255,0.08)',
      marginLeft: Spacing.lg + 44 + Spacing.lg,
    },
    
    // ===== Modal =====
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(10, 10, 15, 0.95)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: '#12121A',
      borderRadius: 8,
      padding: Spacing.xl,
      width: '90%',
      maxWidth: 400,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.3)',
      shadowColor: '#00F0FF',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
      elevation: 8,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: '#EAEAEA',
      marginBottom: Spacing.md,
    },
    modalWarning: {
      fontSize: 14,
      color: '#FF003C',
      marginBottom: Spacing.lg,
    },
    modalInput: {
      backgroundColor: '#0A0A0F',
      borderRadius: 6,
      padding: Spacing.lg,
      color: '#EAEAEA',
      fontSize: 15,
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.2)',
      marginBottom: Spacing.md,
      fontFamily: 'monospace',
    },
    modalHint: {
      fontSize: 12,
      color: '#555570',
      marginBottom: Spacing.lg,
    },
    modalActions: {
      flexDirection: 'row',
      gap: Spacing.md,
      marginTop: Spacing.md,
    },
    modalCancelBtn: {
      flex: 1,
      paddingVertical: Spacing.lg,
      borderRadius: 6,
      alignItems: 'center',
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: 'rgba(0,240,255,0.3)',
    },
    modalCancelBtnText: {
      color: '#00F0FF',
      fontSize: 13,
      fontWeight: '600',
    },
    modalConfirmBtn: {
      flex: 1,
      borderRadius: 6,
      paddingVertical: Spacing.lg,
      alignItems: 'center',
    },
    modalConfirmBtnText: {
      color: '#0A0A0F',
      fontSize: 13,
      fontWeight: '700',
    },
    
    // ===== Import Type Tabs =====
    importTypeTabs: {
      flexDirection: 'row',
      backgroundColor: '#0A0A0F',
      borderRadius: 6,
      padding: 4,
      marginBottom: Spacing.lg,
    },
    importTypeTab: {
      flex: 1,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      borderRadius: 4,
    },
    importTypeTabActive: {
      backgroundColor: '#00F0FF',
      shadowColor: '#00F0FF',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
      elevation: 4,
    },
    importTypeText: {
      color: '#555570',
      fontSize: 13,
      fontWeight: '600',
    },
    importTypeTextActive: {
      color: '#0A0A0F',
      fontSize: 13,
      fontWeight: '700',
    },
    
    // ===== Result Box =====
    resultBox: {
      backgroundColor: '#0A0A0F',
      borderRadius: 6,
      padding: Spacing.lg,
      marginBottom: Spacing.lg,
      borderWidth: 1,
      borderColor: 'rgba(255, 0, 60, 0.3)',
    },
    resultLabel: {
      fontSize: 11,
      letterSpacing: 2,
      textTransform: 'uppercase',
      color: '#555570',
      fontWeight: '600',
      marginBottom: Spacing.sm,
    },
    resultText: {
      fontFamily: 'monospace',
      fontSize: 14,
      lineHeight: 22,
      color: '#EAEAEA',
    },
    
    // ===== Scan Line Decoration =====
    scanLine: {
      height: 1,
      backgroundColor: 'rgba(0,240,255,0.04)',
    },
  });
};
