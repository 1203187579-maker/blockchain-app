import { StyleSheet, Platform } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0D0D0D',
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.xl,
      paddingBottom: Spacing['6xl'],
    },
    
    // Header
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: Spacing.xl,
    },
    headerLeft: {
      flex: 1,
    },
    headerTitle: {
      color: '#FFFFFF',
      fontSize: 28,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    headerSubtitle: {
      color: '#6B7280',
      fontSize: 13,
      marginTop: Spacing.xs,
    },
    headerRight: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: '#1A1A1A',
      justifyContent: 'center',
      alignItems: 'center',
    },
    
    // Main Tabs
    mainTabs: {
      flexDirection: 'row',
      marginBottom: Spacing.lg,
    },
    mainTab: {
      marginRight: Spacing.lg,
    },
    mainTabActive: {},
    mainTabText: {
      color: '#6B7280',
      fontSize: 15,
      fontWeight: '500',
    },
    mainTabTextActive: {
      color: '#F59E0B',
      fontSize: 15,
      fontWeight: '600',
    },
    
    // Action Buttons
    actionButtons: {
      flexDirection: 'row',
      gap: Spacing.md,
      marginBottom: Spacing.xl,
    },
    buyButton: {
      flex: 1,
      backgroundColor: '#1A1A1A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.lg,
      alignItems: 'center',
    },
    buyButtonIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: 'rgba(245, 158, 11, 0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    buyButtonTitle: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '600',
      marginBottom: Spacing.xs,
    },
    buyButtonDesc: {
      color: '#6B7280',
      fontSize: 12,
    },
    sellActionButton: {
      flex: 1,
      backgroundColor: '#F59E0B',
      borderRadius: BorderRadius.xl,
      padding: Spacing.lg,
      alignItems: 'center',
    },
    sellButtonIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: 'rgba(0, 0, 0, 0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    sellButtonTitle: {
      color: '#000000',
      fontSize: 15,
      fontWeight: '600',
      marginBottom: Spacing.xs,
    },
    sellButtonDesc: {
      color: 'rgba(0, 0, 0, 0.6)',
      fontSize: 12,
    },
    
    // Zone Toggle
    zoneToggle: {
      flexDirection: 'row',
      backgroundColor: '#1A1A1A',
      borderRadius: BorderRadius.lg,
      padding: 4,
      marginBottom: Spacing.lg,
    },
    zoneBtn: {
      flex: 1,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      borderRadius: BorderRadius.md,
    },
    zoneBtnActive: {
      backgroundColor: '#F59E0B',
    },
    zoneText: {
      color: '#6B7280',
      fontSize: 14,
      fontWeight: '500',
    },
    zoneTextActive: {
      color: '#000000',
      fontSize: 14,
      fontWeight: '600',
    },
    
    // Zone Content
    zoneContent: {
      marginTop: Spacing.md,
    },
    zoneHeader: {
      marginBottom: Spacing.lg,
    },
    zoneTitle: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '600',
    },
    zoneDesc: {
      color: '#6B7280',
      fontSize: 13,
      marginTop: Spacing.xs,
    },
    
    // Order Card
    orderCard: {
      backgroundColor: '#1A1A1A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    orderHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(245, 158, 11, 0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    userName: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '500',
    },
    orderTime: {
      color: '#6B7280',
      fontSize: 11,
      marginTop: 2,
    },
    orderTotal: {
      color: '#F59E0B',
      fontSize: 16,
      fontWeight: '600',
    },
    
    // Order Divider
    orderDivider: {
      height: 1,
      backgroundColor: '#2A2A2A',
      marginVertical: Spacing.md,
    },
    
    // Order Details
    orderDetails: {
      gap: Spacing.sm,
    },
    orderDetailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    detailLabel: {
      color: '#6B7280',
      fontSize: 12,
    },
    detailValue: {
      color: '#FFFFFF',
      fontSize: 13,
    },
    
    // Status Badge
    statusBadge: {
      paddingHorizontal: Spacing.md,
      paddingVertical: 4,
      borderRadius: BorderRadius.md,
    },
    
    // Sell Button in Card
    sellButton: {
      backgroundColor: '#F59E0B',
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
      marginTop: Spacing.md,
    },
    sellButtonText: {
      color: '#000000',
      fontSize: 14,
      fontWeight: '600',
    },
    
    // Release Button
    releaseButton: {
      backgroundColor: '#22C55E',
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
      marginTop: Spacing.md,
    },
    releaseButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
    },
    
    // Empty State
    emptyContainer: {
      alignItems: 'center',
      paddingVertical: Spacing['4xl'],
    },
    emptyIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#1A1A1A',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    emptyText: {
      color: '#6B7280',
      fontSize: 14,
    },
    
    // Modal
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: '#1A1A1A',
      borderTopLeftRadius: BorderRadius.xl,
      borderTopRightRadius: BorderRadius.xl,
      padding: Spacing.xl,
      paddingBottom: Spacing['2xl'],
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.xl,
    },
    modalTitle: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '600',
    },
    
    // Form
    formGroup: {
      marginBottom: Spacing.lg,
    },
    formLabel: {
      color: '#9CA3AF',
      fontSize: 12,
      marginBottom: Spacing.sm,
    },
    formInput: {
      backgroundColor: '#0D0D0D',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      color: '#FFFFFF',
      fontSize: 16,
    },
    inputWithSuffix: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#0D0D0D',
      borderRadius: BorderRadius.lg,
      paddingLeft: Spacing.lg,
    },
    formInputFlex: {
      flex: 1,
      padding: Spacing.lg,
      color: '#FFFFFF',
      fontSize: 16,
    },
    inputSuffix: {
      color: '#6B7280',
      fontSize: 13,
      paddingRight: Spacing.lg,
    },
    
    // Total Info
    totalInfo: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.xl,
    },
    totalLabel: {
      color: '#9CA3AF',
      fontSize: 13,
    },
    totalValue: {
      color: '#F59E0B',
      fontSize: 18,
      fontWeight: '600',
    },
    
    // Confirm Info
    confirmInfo: {
      gap: Spacing.md,
      marginBottom: Spacing.xl,
    },
    confirmRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    confirmLabel: {
      color: '#6B7280',
      fontSize: 13,
    },
    confirmValue: {
      color: '#FFFFFF',
      fontSize: 15,
    },
    confirmValueHighlight: {
      color: '#F59E0B',
      fontSize: 18,
      fontWeight: '600',
    },
    
    // Submit Button
    submitBtn: {
      backgroundColor: '#F59E0B',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
    submitBtnDisabled: {
      backgroundColor: '#4B5563',
    },
    submitBtnText: {
      color: '#000000',
      fontSize: 16,
      fontWeight: '600',
    },
    
    // Loading
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
};
