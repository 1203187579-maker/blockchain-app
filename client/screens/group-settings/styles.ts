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
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    backButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    headerTitle: {
      flex: 1,
      textAlign: 'center',
      fontSize: 18,
      fontWeight: '600',
      color: '#FFFFFF',
      marginRight: 40,
    },
    groupInfo: {
      alignItems: 'center',
      paddingVertical: Spacing.xl,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    groupAvatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#F59E0B',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: Spacing.md,
    },
    groupAvatarText: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#000000',
    },
    groupName: {
      fontSize: 20,
      fontWeight: '600',
      color: '#FFFFFF',
      marginBottom: Spacing.xs,
    },
    groupDesc: {
      fontSize: 14,
      color: '#9CA3AF',
      textAlign: 'center',
      paddingHorizontal: Spacing.xl,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: '#9CA3AF',
    },
    memberCount: {
      fontSize: 14,
      color: '#6B7280',
    },
    memberList: {
      paddingHorizontal: Spacing.lg,
    },
    memberItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    memberAvatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: 'rgba(245, 158, 11, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    memberAvatarText: {
      fontSize: 18,
      fontWeight: '600',
      color: '#F59E0B',
    },
    memberInfo: {
      flex: 1,
      marginLeft: Spacing.md,
    },
    memberName: {
      fontSize: 15,
      fontWeight: '500',
      color: '#FFFFFF',
    },
    memberRole: {
      fontSize: 12,
      color: '#6B7280',
      marginTop: 2,
    },
    ownerBadge: {
      fontSize: 12,
      color: '#F59E0B',
      marginTop: 2,
    },
    adminBadge: {
      fontSize: 12,
      color: '#22C55E',
      marginTop: 2,
    },
    memberActions: {
      flexDirection: 'row',
      gap: Spacing.sm,
    },
    actionBtn: {
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderRadius: BorderRadius.full,
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    dangerBtn: {
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
    },
    actionBtnText: {
      fontSize: 12,
      color: '#FFFFFF',
    },
    dangerBtnText: {
      color: '#EF4444',
    },
    settingsSection: {
      marginTop: Spacing.lg,
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    settingLabel: {
      fontSize: 15,
      color: '#FFFFFF',
    },
    settingValue: {
      fontSize: 14,
      color: '#6B7280',
    },
    dangerSection: {
      marginTop: Spacing.xl,
      paddingHorizontal: Spacing.lg,
    },
    dangerButton: {
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      borderRadius: BorderRadius.lg,
      paddingVertical: Spacing.md,
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    dangerButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#EF4444',
    },
    leaveButton: {
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      borderRadius: BorderRadius.lg,
      paddingVertical: Spacing.md,
      alignItems: 'center',
    },
    leaveButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#F59E0B',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    emptyText: {
      fontSize: 14,
      color: '#6B7280',
      textAlign: 'center',
      paddingVertical: Spacing.xl,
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
    modalActions: {
      flexDirection: 'row',
      gap: Spacing.md,
      marginTop: Spacing.md,
    },
    modalButton: {
      flex: 1,
      borderRadius: BorderRadius.md,
      paddingVertical: Spacing.md,
      alignItems: 'center',
    },
    cancelButton: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    submitButton: {
      backgroundColor: '#F59E0B',
    },
    cancelButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    submitButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#000000',
    },
    // Bot styles
    addBotButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
    },
    addBotText: {
      color: '#F59E0B',
      fontWeight: '500',
    },
    botAvatar: {
      backgroundColor: 'rgba(139, 92, 246, 0.2)',
    },
    botKeywords: {
      color: '#8B5CF6',
      marginTop: 2,
    },
    emptyBots: {
      paddingVertical: Spacing.xl,
      alignItems: 'center',
    },
    emptyBotsText: {
      color: '#6B7280',
    },
    // Bot option in modal
    botOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    botOptionIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    botOptionInfo: {
      flex: 1,
      marginLeft: Spacing.md,
    },
    botOptionName: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    botOptionDesc: {
      color: '#9CA3AF',
      marginTop: 2,
    },
    botOptionKeywords: {
      color: '#8B5CF6',
      marginTop: 4,
    },
    // Invite friends styles
    sectionRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    inviteButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    friendOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    friendOptionSelected: {
      backgroundColor: 'rgba(245, 158, 11, 0.05)',
    },
    friendAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(245, 158, 11, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    friendAvatarText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#F59E0B',
    },
    friendName: {
      flex: 1,
      marginLeft: Spacing.md,
      color: '#FFFFFF',
    },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkboxSelected: {
      backgroundColor: '#F59E0B',
      borderColor: '#F59E0B',
    },
    selectedCount: {
      color: '#9CA3AF',
      marginBottom: Spacing.md,
    },
    emptyFriends: {
      alignItems: 'center',
      paddingVertical: Spacing.xl,
    },
    emptyFriendsText: {
      color: '#FFFFFF',
      marginTop: Spacing.md,
    },
    emptyFriendsSubtext: {
      color: '#6B7280',
      marginTop: Spacing.xs,
    },
    disabledButton: {
      opacity: 0.5,
    },
  });
};
