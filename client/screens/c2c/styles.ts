import { StyleSheet, Platform } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.lg,
      paddingBottom: Spacing['6xl'],
    },
    
    // Header
    header: {
      marginBottom: Spacing.xl,
    },
    headerTitle: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: '700',
    },
    
    // Tab Navigation
    tabNav: {
      flexDirection: 'row',
      backgroundColor: '#1F2937',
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
      backgroundColor: '#F59E0B',
    },
    tabText: {
      color: '#6B7280',
      fontSize: 14,
      fontWeight: '500',
    },
    tabTextActive: {
      color: '#000000',
      fontSize: 14,
      fontWeight: '600',
    },
    
    // Order Type Toggle
    orderTypeToggle: {
      flexDirection: 'row',
      gap: Spacing.md,
      marginBottom: Spacing.lg,
    },
    orderTypeBtn: {
      flex: 1,
      paddingVertical: Spacing.lg,
      alignItems: 'center',
      backgroundColor: '#111827',
      borderRadius: BorderRadius.lg,
    },
    orderTypeBtnActive: {
      backgroundColor: '#F59E0B',
    },
    orderTypeText: {
      color: '#6B7280',
      fontSize: 14,
      fontWeight: '500',
    },
    orderTypeTextActive: {
      color: '#000000',
      fontSize: 14,
      fontWeight: '600',
    },
    
    // Order Card
    orderCard: {
      backgroundColor: '#111827',
      borderRadius: BorderRadius.lg,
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
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(245,158,11,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    orderUserName: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
    },
    statusBadge: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(245,158,11,0.15)',
    },
    statusText: {
      color: '#F59E0B',
      fontSize: 12,
      fontWeight: '500',
    },
    
    // Order Info
    orderInfo: {
      gap: Spacing.sm,
      marginBottom: Spacing.md,
    },
    orderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    orderLabel: {
      color: '#6B7280',
      fontSize: 12,
    },
    orderValue: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '500',
    },
    orderValueHighlight: {
      color: '#F59E0B',
      fontSize: 16,
      fontWeight: '600',
    },
    
    // Order Actions
    orderActions: {
      flexDirection: 'row',
      gap: Spacing.md,
      marginTop: Spacing.md,
    },
    actionButton: {
      flex: 1,
      backgroundColor: '#F59E0B',
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
    actionButtonText: {
      color: '#000000',
      fontSize: 14,
      fontWeight: '600',
    },
    secondaryButton: {
      flex: 1,
      backgroundColor: '#1F2937',
      paddingVertical: Spacing.md,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
    secondaryButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '500',
    },
    
    // Empty State
    emptyState: {
      alignItems: 'center',
      paddingVertical: Spacing['4xl'],
    },
    emptyText: {
      color: '#6B7280',
      fontSize: 14,
      marginTop: Spacing.md,
    },
    
    // Form Card
    formCard: {
      backgroundColor: '#111827',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
    },
    formTitle: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '600',
      marginBottom: Spacing.xl,
    },
    inputGroup: {
      marginBottom: Spacing.lg,
    },
    inputLabel: {
      color: '#9CA3AF',
      fontSize: 12,
      marginBottom: Spacing.sm,
    },
    input: {
      backgroundColor: '#1F2937',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      color: '#FFFFFF',
      fontSize: 16,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    inputSuffix: {
      position: 'absolute',
      right: Spacing.lg,
    },
    suffixText: {
      color: '#6B7280',
      fontSize: 14,
    },
    
    // Price Info
    priceInfo: {
      backgroundColor: 'rgba(245,158,11,0.1)',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.xl,
    },
    priceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    priceLabel: {
      color: '#9CA3AF',
      fontSize: 12,
    },
    priceValue: {
      color: '#F59E0B',
      fontSize: 14,
      fontWeight: '500',
    },
    
    // Submit Button
    submitButton: {
      backgroundColor: '#F59E0B',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
    },
    submitButtonDisabled: {
      backgroundColor: '#6B7280',
    },
    submitButtonText: {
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
