import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAssignmentStore } from '../store/assignmentStore';
import { fetchAssignment } from '../firebase/assignments';
import { Assignment } from '../types';
import { colors, spacing, fontSize, radius, shadow } from '../utils/theme';
import type { RootStackParamList } from '../../App';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Edit'>;
type RouteProp = NativeStackScreenProps<RootStackParamList, 'Edit'>['route'];

function DateInput({
  value,
  onChange,
}: {
  value: Date;
  onChange: (date: Date) => void;
}) {
  const [text, setText] = useState(formatDateForInput(value));

  function formatDateForInput(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}/${m}/${d}`;
  }

  const handleBlur = () => {
    const match = text.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
    if (match) {
      const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      if (!isNaN(date.getTime())) {
        onChange(date);
        setText(formatDateForInput(date));
        return;
      }
    }
    // 無効な場合は元に戻す
    setText(formatDateForInput(value));
  };

  return (
    <TextInput
      style={styles.input}
      value={text}
      onChangeText={setText}
      onBlur={handleBlur}
      placeholder="YYYY/MM/DD"
      placeholderTextColor={colors.textTertiary}
      keyboardType="numeric"
    />
  );
}

export default function EditScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProp>();
  const { id } = route.params;
  const isEditMode = !!id;

  const { addAssignment, updateAssignment, assignments } = useAssignmentStore();

  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d;
  });
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!isEditMode) return;

    const found = assignments.find((a) => a.id === id);
    if (found) {
      populate(found);
      setIsLoading(false);
    } else {
      fetchAssignment(id).then((data) => {
        if (data) populate(data);
        setIsLoading(false);
      });
    }
  }, [id]);

  function populate(a: Assignment) {
    setTitle(a.title);
    setSubject(a.subject);
    setDueDate(a.dueDate);
    setDescription(a.description ?? '');
  }

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('入力エラー', 'タイトルは必須です');
      return;
    }
    if (!subject.trim()) {
      Alert.alert('入力エラー', '科目名は必須です');
      return;
    }

    setIsSaving(true);
    try {
      if (isEditMode) {
        await updateAssignment(id!, {
          title: title.trim(),
          subject: subject.trim(),
          dueDate,
          description: description.trim() || undefined,
        });
      } else {
        await addAssignment({
          title: title.trim(),
          subject: subject.trim(),
          dueDate,
          description: description.trim() || undefined,
          status: 'not_started',
        });
      }
      navigation.goBack();
    } catch {
      Alert.alert('エラー', '保存に失敗しました。もう一度お試しください。');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* タイトル */}
          <View style={styles.field}>
            <Text style={styles.label}>
              タイトル <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="例：数学レポート第3章"
              placeholderTextColor={colors.textTertiary}
              returnKeyType="next"
            />
          </View>

          {/* 科目名 */}
          <View style={styles.field}>
            <Text style={styles.label}>
              科目名 <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={subject}
              onChangeText={setSubject}
              placeholder="例：数学"
              placeholderTextColor={colors.textTertiary}
              returnKeyType="next"
            />
          </View>

          {/* 締切日 */}
          <View style={styles.field}>
            <Text style={styles.label}>
              締切日 <Text style={styles.required}>*</Text>
            </Text>
            <DateInput value={dueDate} onChange={setDueDate} />
            <Text style={styles.hint}>形式：YYYY/MM/DD</Text>
          </View>

          {/* 詳細説明 */}
          <View style={styles.field}>
            <Text style={styles.label}>詳細説明</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="課題の詳細や注意事項を入力（任意）"
              placeholderTextColor={colors.textTertiary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* 保存・キャンセルボタン */}
          <View style={styles.buttons}>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              disabled={isSaving}
              activeOpacity={0.8}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveBtnText}>
                  {isEditMode ? '変更を保存' : '課題を追加'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelBtnText}>キャンセル</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.md,
    gap: spacing.md,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  required: {
    color: colors.urgent,
  },
  hint: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginTop: 2,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: fontSize.md,
    color: colors.textPrimary,
    ...shadow.card,
  },
  textArea: {
    minHeight: 120,
    paddingTop: spacing.sm + 2,
  },
  buttons: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: '#fff',
  },
  cancelBtn: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelBtnText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
