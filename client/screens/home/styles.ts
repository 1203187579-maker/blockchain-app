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
    
    // Header with notification and settings
    topBar: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
      marginBottom: Spacing.lg,
      gap: Spacing.md,
    },
    topBarButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.1)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    
    // Asset Card (Orange gradient background)
    assetCard: {
      backgroundColor: '#F59E0B',
      borderRadius: BorderRadius.xl,
      padding: Spacing.xl,
      marginBottom: Spacing.xl,
      ...Platform.select({
        web: {
          boxShadow: '0px 4px 20px rgba(245,158,11,0.3)',
        },
        default: {
          shadowColor: '#F59E0B',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 20,
          elevation: 8,
        },
      }),
    },
    assetCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: Spacing.md,
    },
    totalAssetLabel: {
      color: 'rgba(0,0,0,0.7)',
      fontSize: 14,
      fontWeight: '500',
    },
    chainTag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(139,69,19,0.4)',
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.full,
      gap: Spacing.xs,
    },
    chainDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#22C55E',
    },
    chainText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '500',
    },
    totalBalance: {
      color: '#000000',
      fontSize: 36,
      fontWeight: '700',
      marginBottom: Spacing.lg,
    },
    walletAddress: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    walletAddressText: {
      color: 'rgba(0,0,0,0.7)',
      fontSize: 14,
    },
    
    // Quick Actions (4 buttons)
    quickActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: Spacing['2xl'],
      gap: Spacing.md,
    },
    quickActionBtn: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Spacing.lg,
      backgroundColor: '#1F2937',
      borderRadius: BorderRadius.lg,
    },
    quickActionIcon: {
      width: 48,
      height: 48,
      borderRadius: BorderRadius.lg,
      backgroundColor: 'rgba(245,158,11,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    quickActionText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '500',
    },
    
    // Section Header
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    sectionTitle: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    sectionAction: {
      color: '#F59E0B',
      fontSize: 14,
      fontWeight: '500',
    },
    
    // Token Asset List
    tokenList: {
      marginBottom: Spacing['2xl'],
    },
    emptyTokenState: {
      alignItems: 'center',
      paddingVertical: Spacing['3xl'],
      backgroundColor: '#111827',
      borderRadius: BorderRadius.lg,
    },
    emptyTokenText: {
      color: '#6B7280',
      fontSize: 14,
      marginTop: Spacing.md,
    },
    
    // Token Item
    tokenItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: '#111827',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    tokenLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    tokenIcon: {
      width: 44,
      height: 44,
      borderRadius: BorderRadius.full,
      backgroundColor: 'rgba(245,158,11,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    tokenInfo: {
      flex: 1,
    },
    tokenSymbol: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2,
    },
    tokenName: {
      color: '#6B7280',
      fontSize: 12,
    },
    tokenRight: {
      alignItems: 'flex-end',
    },
    tokenBalance: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2,
    },
    tokenValue: {
      color: '#6B7280',
      fontSize: 12,
    },
    
    // Stake Section
    stakeSection: {
      marginBottom: Spacing.xl,
    },
    stakeCard: {
      backgroundColor: '#111827',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    stakeCardTop: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    stakeIconGreen: {
      width: 44,
      height: 44,
      borderRadius: BorderRadius.lg,
      backgroundColor: 'rgba(16,185,129,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    stakeIconBlue: {
      width: 44,
      height: 44,
      borderRadius: BorderRadius.lg,
      backgroundColor: 'rgba(59,130,246,0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    stakeInfo: {
      flex: 1,
    },
    stakeTitle: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 2,
    },
    stakeDesc: {
      color: '#6B7280',
      fontSize: 12,
    },
    stakeApy: {
      color: '#10B981',
      fontSize: 14,
      fontWeight: '600',
    },
    
    // Market Card
    marketCard: {
      backgroundColor: '#111827',
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
      marginBottom: Spacing.md,
    },
    marketRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    marketInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    marketIcon: {
      width: 40,
      height: 40,
      borderRadius: BorderRadius.full,
      backgroundColor: 'rgba(245,158,11,0.15)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: Spacing.md,
    },
    marketPrice: {
      alignItems: 'flex-end',
    },
    marketPriceValue: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2,
    },
    marketChange: {
      fontSize: 12,
      fontWeight: '500',
    },
    marketChangeUp: {
      color: '#22C55E',
    },
    marketChangeDown: {
      color: '#EF4444',
    },
    
    // Loading
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    
    // Create Wallet Button
    createWalletBtn: {
      backgroundColor: '#F59E0B',
      paddingHorizontal: Spacing.xl,
      paddingVertical: Spacing.lg,
      borderRadius: BorderRadius.lg,
      marginTop: Spacing.xl,
    },
    createWalletBtnText: {
      color: '#000000',
      fontSize: 14,
      fontWeight: '600',
    },
  });
};
