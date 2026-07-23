import React, { useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAssignmentStore } from '../store/assignmentStore';
import AssignmentCard from '../components/AssignmentCard';
import SearchBar from '../components/SearchBar';
import FilterTabs from '../components/FilterTabs';
import FAB from '../components/FAB';
import { colors, spacing, fontSize } from '../utils/theme';
import type { RootStackParamList } from '../../App';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const {
    isLoading,
    isLoadingMore,
    error,
    searchQuery,
    filter,
    hasMore,
    loadAssignments,
    loadMore,
    setSearchQuery,
    setFilter,
    getFilteredAssignments,
  } = useAssignmentStore();

  const assignments = getFilteredAssignments();

  useEffect(() => {
    loadAssignments();
  }, []);

  useEffect(() => {
    if (error) {
      Alert.alert('エラー', error);
    }
  }, [error]);

  const handleEndReached = useCallback(() => {
    if (!isLoadingMore && hasMore && searchQuery === '' && filter === 'all') {
      loadMore();
    }
  }, [isLoadingMore, hasMore, searchQuery, filter]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <Text style={styles.title}>課題一覧</Text>
      </View>

      {/* 検索・フィルター */}
      <View style={styles.controls}>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder="タイトル・科目名で検索" />
        <View style={styles.filterRow}>
          <FilterTabs value={filter} onChange={setFilter} />
        </View>
      </View>

      {/* リスト */}
      <FlatList
        data={assignments}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AssignmentCard
            assignment={item}
            onPress={() => navigation.navigate('Detail', { id: item.id })}
          />
        )}
        contentContainerStyle={[
          styles.list,
          assignments.length === 0 && styles.listEmpty,
        ]}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyTitle}>
              {searchQuery || filter !== 'all' ? '該当する課題がありません' : '課題がまだありません'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery || filter !== 'all'
                ? '検索条件を変更してみてください'
                : '右下の ＋ ボタンから課題を追加してください'}
            </Text>
          </View>
        }
        ListFooterComponent={
          isLoadingMore ? (
            <ActivityIndicator
              style={styles.footer}
              size="small"
              color={colors.accent}
            />
          ) : null
        }
      />

      <FAB onPress={() => navigation.navigate('Edit', { id: undefined })} />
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
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  controls: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
  },
  list: {
    paddingBottom: 100,
  },
  listEmpty: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: fontSize.md,
    color: colors.textTertiary,
    textAlign: 'center',
    lineHeight: 22,
  },
  footer: {
    paddingVertical: spacing.lg,
  },
});
