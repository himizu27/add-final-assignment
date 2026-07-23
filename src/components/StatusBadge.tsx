import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Status } from '../types';
import { colors, fontSize, spacing, radius } from '../utils/theme';

const STATUS_LABELS: Record<Status, string> = {
  not_started: '未着手',
  in_progress: '進行中',
  done: '完了',
};

const STATUS_STYLES: Record<Status, { bg: string; text: string }> = {
  not_started: { bg: colors.statusNotStartedBg, text: colors.statusNotStarted },
  in_progress: { bg: colors.statusInProgressBg, text: colors.statusInProgress },
  done: { bg: colors.statusDoneBg, text: colors.statusDone },
};

interface Props {
  status: Status;
}

export default function StatusBadge({ status }: Props) {
  const style = STATUS_STYLES[status];
  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      <Text style={[styles.label, { color: style.text }]}>
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
});
