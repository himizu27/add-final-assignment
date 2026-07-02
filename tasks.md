# 課題管理アプリ 開発タスクリスト

ステータス凡例：`[ ]` 未着手 / `[~]` 進行中 / `[x]` 完了

---

## Phase 1: 環境構築

### 1-1. Expo プロジェクトのセットアップ
- [ ] Expo CLI をインストールする（`npm install -g expo-cli`）
- [ ] `create-expo-app` で TypeScript テンプレートのプロジェクトを作成する
- [ ] 不要なボイラープレートファイルを削除・整理する
- [ ] `src/` ディレクトリを作成し、spec.md のディレクトリ構成を整える

### 1-2. 依存パッケージのインストール
- [ ] React Navigation（`@react-navigation/native`・`@react-navigation/stack`）をインストールする
- [ ] Zustand をインストールする
- [ ] date-fns をインストールする
- [ ] expo-image-picker をインストールする
- [ ] Firebase SDK（`firebase`）をインストールする

### 1-3. Firebase プロジェクトのセットアップ
- [ ] Firebase コンソールで新規プロジェクトを作成する
- [ ] Firestore Database を作成する（開発用ルール：全読み書き許可）
- [ ] Firebase Storage を作成する（開発用ルール：全読み書き許可）
- [ ] Firebase の設定情報（apiKey 等）を取得する
- [ ] `src/firebase/firebaseConfig.ts` に設定情報を記述し Firebase を初期化する
- [ ] `.gitignore` に Firebase 設定情報が含まれないよう確認する

### 1-4. ナビゲーションの基盤構築
- [ ] `App.tsx` に `NavigationContainer` と Stack Navigator を設定する
- [ ] HomeScreen・DetailScreen・EditScreen のプレースホルダーを作成し、ルーティングを確認する

---

## Phase 2: 型定義・ユーティリティ・Firebase 操作層の実装

### 2-1. 型定義
- [ ] `src/types/index.ts` に `Assignment` 型・`Status` 型を定義する

### 2-2. ユーティリティ関数
- [ ] `src/utils/dateUtils.ts` に残り日数計算関数を実装する
- [ ] `src/utils/dateUtils.ts` に締切強調レベル判定関数を実装する（3日以内／4〜7日／8日以上／期限超過）

### 2-3. Firebase 操作関数（Firestore）
- [ ] `src/firebase/assignments.ts` に課題一覧取得関数（ページネーション対応）を実装する
- [ ] `src/firebase/assignments.ts` に課題1件取得関数を実装する
- [ ] `src/firebase/assignments.ts` に課題追加関数を実装する
- [ ] `src/firebase/assignments.ts` に課題更新関数を実装する
- [ ] `src/firebase/assignments.ts` に課題削除関数を実装する

### 2-4. Firebase 操作関数（Storage）
- [ ] `src/firebase/storage.ts` に画像アップロード関数を実装する（最大3枚）
- [ ] `src/firebase/storage.ts` に画像削除関数を実装する

### 2-5. Zustand ストアの実装
- [ ] `src/store/assignmentStore.ts` に課題一覧の状態・取得アクションを実装する
- [ ] ストアに検索キーワード・フィルター状態を管理する機能を追加する
- [ ] ストアに無限スクロール用のページカーソル管理を追加する

---

## Phase 3: 共通コンポーネントの実装

### 3-1. 課題カードコンポーネント
- [ ] `src/components/AssignmentCard.tsx` を作成する
- [ ] タイトル・科目名・締切日・残り日数・ステータスバッジを表示する
- [ ] 締切強調表示（赤・黄・通常・期限超過）を実装する

### 3-2. ステータスバッジコンポーネント
- [ ] `src/components/StatusBadge.tsx` を作成する（未着手／進行中／完了の3種）

### 3-3. 検索バーコンポーネント
- [ ] `src/components/SearchBar.tsx` を作成する

### 3-4. フィルタータブコンポーネント
- [ ] `src/components/FilterTabs.tsx` を作成する（すべて／未完了のみ／完了のみ）

### 3-5. FAB（フローティングアクションボタン）コンポーネント
- [ ] `src/components/FAB.tsx` を作成する

### 3-6. 画像ピッカーコンポーネント
- [ ] `src/components/ImagePickerField.tsx` を作成する（カメラ・カメラロール選択UI、サムネイル表示、削除ボタン）

---

## Phase 4: 画面の実装

### 4-1. 課題一覧画面（HomeScreen）
- [ ] 課題一覧を FlatList で表示し、AssignmentCard を使う
- [ ] 無限スクロール（`onEndReached`）を実装する
- [ ] SearchBar を組み込み、インクリメンタル検索を実装する
- [ ] FilterTabs を組み込み、フィルタリングを実装する
- [ ] 検索とフィルターを同時に適用できるロジックを実装する
- [ ] FAB を配置し、EditScreen（新規登録モード）へ遷移する
- [ ] 課題カードタップで DetailScreen へ遷移する
- [ ] 課題が0件のときの空状態（Empty State）表示を実装する

### 4-2. 課題詳細画面（DetailScreen）
- [ ] 課題の全フィールドを表示する（タイトル・科目・締切日・残り日数・ステータス・詳細説明）
- [ ] 添付画像をサムネイル表示し、タップで拡大表示できるようにする
- [ ] ステータス変更ボタンを実装する（未着手→進行中→完了の順に切り替え）
- [ ] 編集ボタンを実装し、EditScreen（編集モード）へ遷移する
- [ ] 削除ボタンを実装し、確認ダイアログ表示後に削除・一覧画面へ戻る処理を実装する

### 4-3. 課題登録・編集画面（EditScreen）
- [ ] 新規登録モードと編集モードを同一画面で共用する
- [ ] タイトル入力フィールドを実装する（必須）
- [ ] 科目名入力フィールドを実装する（必須）
- [ ] 締切日入力（日付ピッカー）を実装する（必須）
- [ ] 詳細説明入力フィールドを実装する（任意・複数行）
- [ ] ImagePickerField を組み込み、画像添付（最大3枚）を実装する（任意）
- [ ] 必須項目の入力バリデーションを実装する
- [ ] 保存ボタン：Firebase への保存処理・完了後に画面を閉じる
- [ ] キャンセルボタン：確認なしで画面を閉じる

---

## Phase 5: UI の仕上げ

### 5-1. デザインの統一
- [ ] `src/utils/theme.ts` にカラー・フォントサイズ・余白の定数を定義する
- [ ] 全画面・全コンポーネントにテーマを適用する（ホワイト・グレー系、アクセントはブルー）
- [ ] 角丸・シャドウを適切に設定し Apple ライクな見た目に整える

### 5-2. ローディング・エラー表示
- [ ] Firebase 取得中のローディングインジケーターを各画面に追加する
- [ ] Firebase 操作失敗時のエラーアラートを実装する

### 5-3. 操作性の確認・調整
- [ ] タップターゲットのサイズを確認し、必要に応じて調整する
- [ ] キーボード表示時のレイアウト崩れ（KeyboardAvoidingView）を確認・修正する
- [ ] iOS・Android の両環境で動作確認する

---

## Phase 6: 最終確認・リリース準備

### 6-1. 動作確認
- [ ] 全画面の基本フロー（登録→一覧→詳細→編集→削除）を通しで確認する
- [ ] 検索・フィルター・無限スクロールの動作を確認する
- [ ] 画像添付・拡大表示・削除の動作を確認する
- [ ] 締切強調表示が正しく動作することを確認する
- [ ] ステータス変更が正しく Firestore に反映されることを確認する

### 6-2. コードの整理
- [ ] 不要なコメント・console.log を削除する
- [ ] TypeScript の型エラーがないことを確認する（`npx tsc --noEmit`）

### 6-3. Firebase セキュリティルールの見直し（本番前）
- [ ] Firestore のセキュリティルールを最低限の制限に変更する
- [ ] Storage のセキュリティルールを最低限の制限に変更する
