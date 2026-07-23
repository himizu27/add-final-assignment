import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { useAssignmentStore } from '../store/assignmentStore';
import { fetchAssignment } from '../firebase/assignments';
import { Assignment, Status } from '../types';
import StatusBadge from '../components/StatusBadge';
import { formatDaysRemaining, getUrgencyLevel } from '../utils/dateUtils';
import { colors, spacing, fontSize, radius, shadow } from '../utils/theme';
import type { RootStackParamList } from '../../App';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Detail'>;
type RouteProp = NativeStackScreenProps<RootStackParamList, 'Detail'>['route'];

const NEXT_STATUS: Record<Status, Status | null> = {
  not_started: 'in_progress',
  in_progress: 'done',
  done: null,
};

const NEXT_STATUS_LABEL: Record<Status, string> = {
  not_started: '進行中にする',
  in_progress: '完了にする',
  done: '完了済み',
};

export default function DetailScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProp>();
  const { id } = route.params;

  const { updateStatus, deleteAssignment, assignments } = useAssignmentStore();

  const [assignment, setAssignment] = useState<Assignment | null>(
    assignments.find((a) => a.id === id) ?? null
  );
  const [isLoading, setIsLoading] = useState(!assignment);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!assignment) {
      fetchAssignment(id).then((data) => {
        setAssignment(data);
        setIsLoading(false);
      });
    }
  }, [id]);

  // ストアが更新されたら同期
  useEffect(() => {
    const found = assignments.find((a) => a.id === id);
    if (found) setAssignment(found);
  }, [assignments]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (!assignment) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>課題が見つかりませんでした</Text>
      </View>
    );
  }

  const urgency = getUrgencyLevel(assignment.dueDate);
  const daysText = formatDaysRemaining(assignment.dueDate);
  const urgencyColor =
    urgency === 'overdue' || urgency === 'urgent'
      ? colors.urgent
      : urgency === 'warning'
      ? colors.warning
      : colors.textSecondary;

  const nextStatus = NEXT_STATUS[assignment.status];

  const handleStatusChange = async () => {
    if (!nextStatus) return;
    setIsUpdating(true);
    try {
      await updateStatus(id, nextStatus);
    } catch {
      Alert.alert('エラー', 'ステータスの更新に失敗しました');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      '課題を削除',
      '削除しますか？この操作は取り消せません。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAssignment(id);
              navigation.goBack();
            } catch {
              Alert.alert('エラー', '削除に失敗しました');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* 科目・ステータス */}
        <View style={styles.row}>
          <Text style={styles.subject}>{assignment.subject}</Text>
          <StatusBadge status={assignment.status} />
        </View>

        {/* タイトル */}
        <Text style={styles.title}>{assignment.title}</Text>

        {/* 締切日 */}
        <View style={[styles.card, shadow.card]}>
          <Text style={styles.cardLabel}>締切日</Text>
          <Text style={styles.dateText}>
            {format(assignment.dueDate, 'yyyy年M月d日（E）', { locale: ja })}
          </Text>
          <Text style={[styles.daysText, { color: assignment.status === 'done' ? colors.textTertiary : urgencyColor }]}>
            {assignment.status === 'done' ? '完了済み' : daysText}
          </Text>
        </View>

        {/* 詳細説明 */}
        {assignment.description ? (
          <View style={[styles.card, shadow.card]}>
            <Text style={styles.cardLabel}>詳細説明</Text>
            <Text style={styles.description}>{assignment.description}</Text>
          </View>
        ) : null}

        {/* ステータス変更ボタン */}
        <TouchableOpacity
          style={[
            styles.statusBtn,
            !nextStatus && styles.statusBtnDisabled,
          ]}
          onPress={handleStatusChange}
          disabled={!nextStatus || isUpdating}
          activeOpacity={0.8}
        >
          {isUpdating ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={[styles.statusBtnText, !nextStatus && styles.statusBtnTextDisabled]}>
              {NEXT_STATUS_LABEL[assignment.status]}
            </Text>
          )}
        </TouchableOpacity>

        {/* 編集・削除ボタン */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('Edit', { id: assignment.id })}
            activeOpacity={0.8}
          >
            <Text style={styles.editBtnText}>編集</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDelete}
            activeOpacity={0.8}
          >
            <Text style={styles.deleteBtnText}>削除</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  errorText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
  },
  scroll: {
    padding: spacing.md,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subject: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 36,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
  },
  cardLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dateText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  daysText: {
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  description: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  statusBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  statusBtnDisabled: {
    backgroundColor: colors.border,
  },
  statusBtnText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: '#fff',
  },
  statusBtnTextDisabled: {
    color: colors.textTertiary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  editBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  editBtnText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.accent,
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: colors.urgentLight,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  deleteBtnText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.urgent,
  },
});
