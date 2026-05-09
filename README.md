# 月次請求書自動作成ツール

毎月1日にGoogleスプレッドシートのテンプレートから請求書を生成し、PDFに変換してGoogle Driveに保存するCloud Functionsです。

## 前提条件

- Node.js 24
- Google Cloud SDK (`gcloud` CLI)
- GCPプロジェクト（課金有効化済み）

---

## セットアップ手順

### 1. GCP APIの有効化

```bash
gcloud services enable sheets.googleapis.com drive.googleapis.com gmail.googleapis.com cloudfunctions.googleapis.com cloudscheduler.googleapis.com run.googleapis.com cloudbuild.googleapis.com secretmanager.googleapis.com
```

### 2. Service Accountの作成

```bash
gcloud iam service-accounts create invoice-bot \
  --display-name="Invoice Bot"

PROJECT_ID=$(gcloud config get-value project)
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')

# Cloud SchedulerがCloud Run（Gen2の実体）を呼び出すために必要
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:invoice-bot@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/run.invoker"

# Cloud Functions Gen2はビルド時にCloud BuildがService Accountに成り代わるため必要
gcloud iam service-accounts add-iam-policy-binding \
  invoice-bot@$PROJECT_ID.iam.gserviceaccount.com \
  --member="serviceAccount:$PROJECT_NUMBER@cloudbuild.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"

# Secret Managerからシークレットを読み取るために必要
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:invoice-bot@$PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### 3. GoogleスプレッドシートとDriveフォルダの準備

Sheets・Drive へのアクセスは OAuth2（手順5で取得するリフレッシュトークン）を通じてユーザー権限で行います。そのため、リフレッシュトークン取得に使う Google アカウントが以下のリソースに**編集者**としてアクセスできることを確認してください。

- 請求書テンプレートのスプレッドシート
- PDF 保存先の Drive フォルダ

### 4. OAuth2クライアントIDの作成

1. [GCPコンソール](https://console.cloud.google.com/apis/credentials) にアクセス
2. 「認証情報を作成」→「OAuthクライアントID」を選択
3. アプリケーションの種類: **デスクトップアプリ**
4. 作成後、クライアントIDとクライアントシークレットを控える

### 5. リフレッシュトークンの取得

```bash
cp .env.example .env
# GOOGLE_CLIENT_ID と GOOGLE_CLIENT_SECRET を.envに記入してから実行

npm install
npm run get-token
```

表示されたURLにアクセスし、認証コードを入力するとリフレッシュトークンが表示されます。
`.env` の `GOOGLE_REFRESH_TOKEN` に設定してください。

### 6. Secret Managerへの登録

機密情報（OAuth認証情報）をSecret Managerに登録します。`.env` の値をそのまま読み込んで登録できます。

```bash
grep GOOGLE_CLIENT_ID .env | cut -d= -f2 | gcloud secrets create GOOGLE_CLIENT_ID --data-file=-
grep GOOGLE_CLIENT_SECRET .env | cut -d= -f2 | gcloud secrets create GOOGLE_CLIENT_SECRET --data-file=-
grep GOOGLE_REFRESH_TOKEN .env | cut -d= -f2 | gcloud secrets create GOOGLE_REFRESH_TOKEN --data-file=-
```

更新する場合は `create` の代わりに `versions add` を使います。

```bash
grep GOOGLE_REFRESH_TOKEN .env | cut -d= -f2 | gcloud secrets versions add GOOGLE_REFRESH_TOKEN --data-file=-
```

### 7. 環境変数の設定

`.env.example` を参考に `.env` を作成し、すべての値を設定します。

---

## デプロイ

```bash
npm run build

PROJECT_ID=$(gcloud config get-value project)

NON_SECRET_VARS=$(grep -E '^(SPREADSHEET_ID|TEMPLATE_SHEET_GID|PDF_FOLDER_ID|UNIT_PRICE|NOTIFICATION_EMAIL|GMAIL_USER)=' .env | xargs | tr ' ' ',')

gcloud functions deploy invoice-creation \
  --gen2 \
  --runtime=nodejs24 \
  --region=asia-northeast1 \
  --trigger-http \
  --entry-point=createInvoice \
  --service-account=invoice-bot@$PROJECT_ID.iam.gserviceaccount.com \
  --set-env-vars="$NON_SECRET_VARS" \
  --set-secrets="GOOGLE_CLIENT_ID=GOOGLE_CLIENT_ID:latest,GOOGLE_CLIENT_SECRET=GOOGLE_CLIENT_SECRET:latest,GOOGLE_REFRESH_TOKEN=GOOGLE_REFRESH_TOKEN:latest"
```

### Cloud Schedulerの設定

```bash
FUNCTION_URL=$(gcloud functions describe invoice-creation \
  --region=asia-northeast1 \
  --format='value(serviceConfig.uri)')

gcloud scheduler jobs create http invoice-monthly \
  --location=asia-northeast1 \
  --schedule="0 9 1 * *" \
  --time-zone="Asia/Tokyo" \
  --uri="$FUNCTION_URL" \
  --oidc-service-account-email=invoice-bot@$PROJECT_ID.iam.gserviceaccount.com \
  --message-body="{}"
```

---

## 動作確認

```bash
# 手動トリガー
gcloud scheduler jobs run invoice-monthly --location=asia-northeast1

# ログ確認
gcloud functions logs read invoice-creation --region=asia-northeast1 --limit=20
```

---

## ローカル開発

セットアップ手順の5で取得した `GOOGLE_REFRESH_TOKEN` がそのまま使えます。追加の認証設定は不要です。

```bash
npm run build
npm run start:local  # .envを自動で読み込んで起動
# 別ターミナルで
curl -X POST http://localhost:8080
```

---

## 環境変数一覧

| 変数名 | 説明 |
|--------|------|
| `SPREADSHEET_ID` | GoogleスプレッドシートのID |
| `TEMPLATE_SHEET_GID` | テンプレートシートのGID |
| `PDF_FOLDER_ID` | PDF保存先DriveフォルダのID |
| `UNIT_PRICE` | 単価（税抜、数値） |
| `NOTIFICATION_EMAIL` | 通知先メールアドレス |
| `GOOGLE_CLIENT_ID` | Google OAuth2クライアントID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth2クライアントシークレット |
| `GOOGLE_REFRESH_TOKEN` | Google OAuth2リフレッシュトークン（Gmail・Sheets・Drive共通） |
| `GMAIL_USER` | 送信元Gmailアドレス |
