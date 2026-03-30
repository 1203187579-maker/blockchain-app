import { StyleSheet } from 'react-native';
import { Spacing, BorderRadius, Theme } from '@/constants/theme';

export const createStyles = (theme: Theme) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: Spacing['2xl'],
    },
    header: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing['2xl'],
      paddingBottom: Spacing.lg,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    headerTitle: {
      color: '#FFFFFF',
    },
    headerActions: {
      flexDirection: 'row',
      gap: Spacing.md,
    },
    actionButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderRadius: BorderRadius.lg,
      paddingHorizontal: Spacing.md,
      height: 44,
    },
    searchInput: {
      flex: 1,
      color: '#FFFFFF',
      fontSize: 15,
      marginLeft: Spacing.sm,
    },
    tabContainer: {
      flexDirection: 'row',
      paddingHorizontal: Spacing.lg,
      marginBottom: Spacing.md,
    },
    tab: {
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.sm,
      borderRadius: BorderRadius.full,
      marginRight: Spacing.sm,
    },
    activeTab: {
      backgroundColor: '#F59E0B',
    },
    inactiveTab: {
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    tabText: {
      fontSize: 14,
      fontWeight: '600',
    },
    activeTabText: {
      color: '#000000',
    },
    inactiveTabText: {
      color: '#9CA3AF',
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
      paddingHorizontal: Spacing.lg,
      marginBottom: Spacing.md,
    },
    groupList: {
      paddingHorizontal: Spacing.lg,
    },
    groupCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 255, 255, 0.03)',
      borderRadius: BorderRadius.lg,
      padding: Spacing.md,
      marginBottom: Spacing.sm,
    },
    groupAvatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: '#F59E0B',
      justifyContent: 'center',
      alignItems: 'center',
    },
    groupAvatarText: {
      fontSize: 20,
      fontWeight: 'bold',
      color: '#000000',
    },
    groupInfo: {
      flex: 1,
      marginLeft: Spacing.md,
    },
    groupName: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
      marginBottom: 2,
    },
    groupDesc: {
      fontSize: 13,
      color: '#9CA3AF',
    },
    groupMeta: {
      alignItems: 'flex-end',
    },
    memberCount: {
      fontSize: 12,
      color: '#6B7280',
      marginBottom: 4,
    },
    joinButton: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.full,
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
    },
    joinedBadge: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.full,
      backgroundColor: 'rgba(34, 197, 94, 0.1)',
    },
    joinButtonText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#F59E0B',
    },
    joinedText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#22C55E',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: Spacing['3xl'],
    },
    emptyIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: '#FFFFFF',
      marginBottom: Spacing.sm,
    },
    emptyText: {
      fontSize: 14,
      color: '#9CA3AF',
      textAlign: 'center',
    },
    createButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F59E0B',
      borderRadius: BorderRadius.lg,
      paddingVertical: Spacing.md,
      marginHorizontal: Spacing.lg,
      marginTop: Spacing.md,
    },
    createButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#000000',
      marginLeft: Spacing.sm,
    },
    // Modal styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      width: '90%',
      maxWidth: 400,
      backgroundColor: '#1A1A1A',
      borderRadius: BorderRadius.xl,
      padding: Spacing.lg,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.lg,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    modalClose: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    input: {
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      borderRadius: BorderRadius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      fontSize: 15,
      color: '#FFFFFF',
      marginBottom: Spacing.md,
    },
    textArea: {
      minHeight: 80,
      textAlignVertical: 'top',
    },
    submitButton: {
      backgroundColor: '#F59E0B',
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      marginTop: Spacing.sm,
    },
    submitButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#000000',
    },
  });
};
