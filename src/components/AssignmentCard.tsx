import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Assignment } from '../types';
import { getDaysRemaining, formatDaysRemaining, getUrgencyLevel } from '../utils/dateUtils';
import { colors, spacing, radius, fontSize, shadow } from '../utils/theme';
import StatusBadge from './StatusBadge';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

interface Props {
  assignment: Assignment;
  onPress: () => void;
}

export default function AssignmentCard({ assignment, onPress }: Props) {
  const urgency = getUrgencyLevel(assignment.dueDate);
  const daysText = formatDaysRemaining(assignment.dueDate);
  const isDone = assignment.status === 'done';

  const urgencyColor =
    urgency === 'overdue' || urgency === 'urgent'
      ? colors.urgent
      : urgency === 'warning'
      ? colors.warning
      : colors.textSecondary;

  const urgencyBg =
    urgency === 'overdue' || urgency === 'urgent'
      ? colors.urgentLight
      : urgency === 'warning'
      ? colors.warningLight
      : 'transparent';

  return (
    <TouchableOpacity
      style={[styles.card, shadow.card]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.subject} numberOfLines={1}>
          {assignment.subject}
        </Text>
        <StatusBadge status={assignment.status} />
      </View>

      <Text
        style={[styles.title, isDone && styles.titleDone]}
        numberOfLines={2}
      >
        {assignment.title}
      </Text>

      <View style={[styles.dueBadge, { backgroundColor: urgencyBg }]}>
        <Text style={[styles.daysText, { color: isDone ? colors.textTertiary : urgencyColor }]}>
          {isDone ? '完了済み' : daysText}
        </Text>
        <Text style={styles.dateText}>
          {format(assignment.dueDate, 'M月d日（E）', { locale: ja })}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm / 2,
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subject: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 22,
  },
  titleDone: {
    color: colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  dueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  daysText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  dateText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
