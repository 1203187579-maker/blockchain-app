import { StyleSheet, Platform } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    scrollContent: {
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
    
    // Asset Card (新)
    assetCard: {
      backgroundColor: '#111827',
      borderRadius: BorderRadius.xl,
      padding: Spacing.lg,
      marginBottom: Spacing.xl,
    },
    assetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    assetIcon: {
      width: 48,
      height: 48,
      borderRadius: BorderRadius.lg,
      backgroundColor: 'rgba(245,158,11,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    assetInfo: {
      flex: 1,
    },
    assetLabel: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2,
    },
    assetAddress: {
      color: '#6B7280',
      fontSize: 12,
    },
    assetRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.05)',
      borderRadius: BorderRadius.lg,
      padding: Spacing.md,
    },
    assetItem: {
      flex: 1,
      alignItems: 'center',
    },
    assetItemLabel: {
      color: '#6B7280',
      fontSize: 11,
      marginBottom: Spacing.xs,
    },
    assetDivider: {
      width: 1,
      height: 40,
      backgroundColor: 'rgba(255,255,255,0.1)',
    },
    referralRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    referralCodeText: {
      color: '#F59E0B',
      fontSize: 14,
      fontWeight: '500',
    },
    kycRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    kycStatusText: {
      color: '#F59E0B',
      fontSize: 14,
      fontWeight: '500',
    },
    kycVerified: {
      color: '#22C55E',
    },
    
    // Stats Card
    statsCard: {
      backgroundColor: '#111827',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.xl,
    },
    statsTitle: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: Spacing.lg,
    },
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statValue: {
      color: '#F59E0B',
      fontSize: 24,
      fontWeight: '700',
      marginBottom: Spacing.xs,
    },
    statLabel: {
      color: '#6B7280',
      fontSize: 12,
    },
    
    // Menu Section
    menuSection: {
      marginBottom: Spacing.xl,
    },
    sectionTitle: {
      color: '#6B7280',
      fontSize: 12,
      fontWeight: '500',
      marginBottom: Spacing.md,
      marginLeft: Spacing.sm,
    },
    
    // Menu Item
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#111827',
      padding: Spacing.lg,
      borderRadius: BorderRadius.lg,
      marginBottom: Spacing.sm,
    },
    menuIcon: {
      width: 40,
      height: 40,
      borderRadius: BorderRadius.lg,
      backgroundColor: 'rgba(245,158,11,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    menuText: {
      flex: 1,
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '500',
    },
    menuArrow: {
      color: '#6B7280',
    },
    
    // KYC Status
    kycBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.md,
      backgroundColor: 'rgba(34,197,94,0.15)',
    },
    kycBadgePending: {
      backgroundColor: 'rgba(245,158,11,0.15)',
    },
    kycBadgeText: {
      color: '#22C55E',
      fontSize: 12,
      fontWeight: '500',
      marginLeft: Spacing.xs,
    },
    kycBadgeTextPending: {
      color: '#F59E0B',
    },
    
    // Logout Button
    logoutButton: {
      backgroundColor: '#1F2937',
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      alignItems: 'center',
      marginTop: Spacing.lg,
    },
    logoutButtonText: {
      color: '#EF4444',
      fontSize: 16,
      fontWeight: '500',
    },
    
    // Loading
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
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
  });
};
