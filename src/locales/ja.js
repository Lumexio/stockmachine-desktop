export default {
  "app": {
    "title": "STOCKMACHINE",
    "theme": {
      "dark": "ダークモード",
      "light": "ライトモード"
    }
  },
  "navigation": {
    "products": "製品",
    "categories": "カテゴリー",
    "racks": "ラック",
    "shelves": "棚",
    "settings": "設定",
    "dashboard": "ダッシュボード",
    "history": "履歴"
  },
  "actions": {
    "create": "作成",
    "edit": "編集",
    "delete": "削除",
    "save": "保存",
    "cancel": "キャンセル",
    "close": "閉じる",
    "confirm": "確認",
    "import": "インポート",
    "export": "在庫をエクスポート",
    "entry": "入庫",
    "withdrawal": "出庫",
    "data": "データ",
    "discard": "破棄"
  },
  "modals": {
    "deleteConfirm": "このレコードを削除しますか？",
    "import": {
      "title": "データのインポート",
      "selectFile": "ファイルを選択"
    }
  },
  "messages": {
    "success": {
      "created": "レコードが正常に作成されました",
      "updated": "レコードが正常に更新されました",
      "deleted": "レコードが正常に削除されました",
      "imported": "データが正常にインポートされ更新されました",
      "exported": "データが正常にエクスポートされ更新されました"
    },
    "error": {
      "create": "レコードの作成中にエラーが発生しました",
      "update": "レコードの更新中にエラーが発生しました",
      "delete": "レコードの削除中にエラーが発生しました",
      "import": "インポート中にエラーが発生しました",
      "export": "エクスポート中にエラーが発生しました",
      "noLocation": "場所がありません",
      "permissionRequired": "許可が必要です",
      "cameraPermission": "スキャンするにはカメラの許可が必要です。"
    },
    "confirm": {
      "discard": "変更を破棄しますか？"
    },
    "info": {
      "pointCamera": "カメラをバーコードに向けてください"
    }
  },
  "common": {
    "search": "検索",
    "actions": "アクション",
    "notes": "メモ",
    "noData": "データなし",
    "quantity": "数量",
    "optional": "オプション"
  },
  "tables": {
    "products": {
      "title": "製品管理",
      "create": "製品作成",
      "edit": "製品編集",
      "delete": "製品削除",
      "columns": {
        "name": "名前",
        "category_name": "カテゴリー",
        "shelve_name": "棚",
        "rack_name": "ラック",
        "quantity": "数量",
        "description": "説明",
        "supplier_name": "サプライヤー",
        "cost_price": "原価",
        "selling_price": "販売価格",
        "min_stock": "最小在庫",
        "barcode": "バーコード"
      }
    },
    "categories": {
      "title": "カテゴリー管理",
      "create": "カテゴリー作成",
      "edit": "カテゴリー編集",
      "delete": "カテゴリー削除",
      "columns": {
        "id": "ID",
        "name": "名前",
        "description": "説明"
      }
    },
    "shelves": {
      "title": "棚管理",
      "create": "棚作成",
      "edit": "棚編集",
      "delete": "棚削除",
      "columns": {
        "id": "ID",
        "name": "名前"
      }
    },
    "racks": {
      "title": "ラック管理",
      "create": "ラック作成",
      "edit": "ラック編集",
      "delete": "ラック削除",
      "columns": {
        "id": "ID",
        "name": "名前",
        "shelve_name": "棚"
      }
    },
    "history": {
      "title": "操作履歴",
      "columns": {
        "entity_type": "エンティティ種別",
        "operation": "操作",
        "quantity_before": "変更前数量",
        "quantity_after": "変更後数量",
        "notes": "メモ",
        "created_at": "日時",
        "user": "ユーザー",
        "entity": "エンティティ",
        "qty_change": "数量変更"
      }
    },
    "suppliers": {
      "title": "サプライヤー",
      "columns": {
        "name": "名前",
        "contact_name": "担当者名",
        "email": "メール",
        "phone": "電話番号"
      }
    }
  },
  "forms": {
    "label": {
      "import": {
        "title": "データのインポート",
        "selectFile": "ファイルを選択"
      },
      "products": {
        "name": "名前",
        "quantity": "数量",
        "description": "説明",
        "category_name": "カテゴリー",
        "shelve_name": "棚",
        "rack_name": "ラック",
        "supplier_name": "サプライヤー",
        "cost_price": "原価",
        "selling_price": "販売価格",
        "min_stock": "最小在庫",
        "lead_time_days": "リードタイム（日）",
        "status": "ステータス",
        "barcode": "バーコード"
      },
      "categories": {
        "name": "名前",
        "description": "説明"
      },
      "shelves": {
        "name": "名前",
        "description": "説明"
      },
      "racks": {
        "name": "名前",
        "description": "説明",
        "shelve_name": "棚"
      },
      "suppliers": {
        "name": "名前",
        "contact_name": "担当者名",
        "email": "メール",
        "phone": "電話番号",
        "address": "住所"
      }
    },
    "placeholders": {
      "name": "名前を入力",
      "description": "説明を入力",
      "quantity": "数量を入力",
      "price": "価格を入力",
      "category": "カテゴリーを選択",
      "shelve": "棚を選択",
      "rack": "ラックを選択",
      "notes": "メモ",
      "barcode": "バーコードをスキャンまたは入力"
    },
    "validation": {
      "required": "この項目は必須です"
    }
  },
  "auth": {
    "login": "ログイン",
    "register": "登録",
    "logout": "ログアウト",
    "email": "メールアドレス",
    "password": "パスワード",
    "name": "氏名",
    "role": "役割",
    "orgName": "組織名",
    "orgNameHint": "個人として登録する場合は空白にしてください",
    "noAccount": "アカウントをお持ちでない方は登録してください",
    "hasAccount": "アカウントをお持ちの方はログインしてください",
    "invalidCredentials": "メールアドレスまたはパスワードが正しくありません",
    "continueOffline": "オフラインで続行",
    "createAccount": "アカウント作成",
    "agreeStart": "アカウントを作成すると、",
    "terms": "利用規約",
    "agreeAnd": "と",
    "privacy": "プライバシーポリシー",
    "agreeEnd": "に同意したものとみなされます。",
    "accountType": "アカウントの種類",
    "individual": "個人",
    "individualDesc": "個人利用 — 1つの在庫",
    "organization": "組織",
    "orgDesc": "チーム向け複数拠点の在庫管理",
    "forgotPassword": "パスワードをお忘れですか？",
    "error": "エラー",
    "resetRequired": "セキュリティのため、新しいパスワードを設定してください。メールでコードをお送りします。",
    "reset": {
      "title": "パスワードの再設定",
      "intro": "アカウントのメールアドレスを入力すると、再設定コードをお送りします。",
      "sendCode": "コードを送信",
      "codeSent": "そのメールアドレスのアカウントがあれば、コードを送信しました。有効期限は30分です。",
      "code": "再設定コード",
      "newPassword": "新しいパスワード",
      "confirmPassword": "新しいパスワード（確認）",
      "submit": "新しいパスワードを設定",
      "success": "パスワードを更新しました。ログインできます。",
      "mismatch": "パスワードが一致しません",
      "tooShort": "8文字以上にしてください",
      "invalidCode": "コードが無効か期限切れです",
      "resend": "新しいコードを送信",
      "failed": "問題が発生しました。もう一度お試しください。"
    },
    "verify": {
      "title": "メールアドレスを確認してください",
      "body": "確認コードを送信しました:",
      "code": "確認コード",
      "submit": "確認する",
      "resend": "新しいコードを送信",
      "sent": "新しいコードを送信しました。受信トレイをご確認ください。",
      "invalidCode": "コードが無効か期限切れです",
      "resendFailed": "新しいコードを送信できませんでした。1分待ってからもう一度お試しください。",
      "required": "先に、お送りしたコードでメールアドレスを確認してください。"
    },
    "changePassword": {
      "title": "セキュリティとパスワード",
      "currentPassword": "現在のパスワード",
      "submit": "パスワードを更新",
      "success": "パスワードを更新しました",
      "wrongCurrent": "現在のパスワードが正しくありません"
    }
  },
  "settings": {
    "title": "設定",
    "userProfile": "ユーザープロフィール",
    "language": "言語",
    "appearance": "外観",
    "account": "アカウント",
    "connectAccount": "アカウントを接続",
    "loginToSync": "デバイス間で在庫を同期するにはログインしてください。",
    "registerOnWeb": "ウェブで登録",
    "colorSchemes": "カラースキーム",
    "catalogSnapshot": "カタログスナップショット",
    "snapshotDescription": "データをバックアップ",
    "snapshotWarning": "警告",
    "exportSnapshot": "エクスポート",
    "importSnapshot": "インポート",
    "snapshotAdminOnly": "管理者のみ",
    "googleConnected": "Google 接続済み",
    "googleNotConnected": "Google 未接続",
    "connectGoogleDrive": "Google Driveに接続",
    "syncThisDevice": "このデバイスを同期",
    "restoreGoogleDrive": "Driveから復元",
    "snapshotInvalid": "無効なスナップショット",
    "googleSynced": "同期済み",
    "snapshotConfirm": "確認しますか？",
    "googleRestored": "復元済み",
    "snapshotExported": "エクスポート済み",
    "snapshotTooLarge": "サイズが大きすぎます",
    "snapshotImported": "インポート済み"
  },
  "welcome": {
    "title": "STOCKMACHINEへようこそ",
    "subtitle": "アカウントを接続してデバイス間で在庫を同期するか、オフラインで作業を続けてください。",
    "loginBtn": "ログイン",
    "registerBtn": "オンラインで登録",
    "offlineBtn": "オフラインで続行"
  },
  "sync": {
    "pending": "{n}件保留中",
    "syncing": "同期中…",
    "complete": "同期: {synced}件成功, {failed}件失敗",
    "failed": "同期エラー",
    "online": "オンライン",
    "offline": "オフライン"
  },
  "dashboard": {
    "title": "ダッシュボード",
    "totalProducts": "総製品数",
    "lowStock": "在庫不足",
    "movementsToday": "本日の動き",
    "totalEntries": "入庫合計 (数量)",
    "totalWithdrawals": "出庫合計 (数量)",
    "topProducts": "主要製品",
    "stockMovements": "在庫移動（30日）",
    "recentOperations": "最近の操作履歴",
    "noData": "データなし",
    "lowStockAlert": "在庫不足アラート",
    "categoryStock": "カテゴリ別の在庫レベル",
    "totalStock": "総在庫",
    "totalValue": "総価値",
    "movements": "動き"
  },
  "entityTypes": {
    "product": "製品",
    "category": "カテゴリー",
    "rack": "ラック",
    "shelf": "棚"
  },
  "history": {
    "filters": {
      "all": "すべて",
      "entry": "入庫",
      "withdrawal": "出庫",
      "product": "製品",
      "category": "カテゴリー",
      "rack": "ラック",
      "shelf": "棚"
    },
    "entity": "エンティティ",
    "quantityBefore": "変更前",
    "quantityAfter": "変更後"
  },
  "importExport": {
    "importTitle": "インポートウィザード",
    "exportTitle": "エクスポートウィザード",
    "export": "エクスポート",
    "stepEntity": "データを選択",
    "stepFile": "ファイルをアップロード",
    "stepMap": "列を対応付け",
    "chooseEntity": "インポートするデータの種類を選んでください。",
    "targetEntity": "インポート先",
    "snapshotHint": "完全バックアップは StockMachine からエクスポートした JSON ファイルです。列の対応付けは不要です。",
    "snapshotEntity": "完全バックアップ (JSON)",
    "selectFile": "ファイルを選択",
    "freePlanImport": "Free プランでは Excel ファイル (.xlsx, .xls) をインポートできます。CSV と JSON をインポートするには Pro または Max にアップグレードしてください。",
    "snapshotUploaded": "バックアップをアップロードしました。「次へ」で内容を確認します。",
    "mapHint": "ファイルの各列を StockMachine の項目に対応付けてください。",
    "fileColumn": "ファイルの列",
    "dbField": "StockMachine の項目",
    "ignoreColumn": "この列は無視",
    "snapshotValid": "このバックアップは有効です。インポートするとカタログ情報が更新されます。在庫数・原価・仕入先・履歴は変更されません。",
    "ready": "{count} 行を {entity} にインポートする準備ができました。",
    "back": "戻る",
    "next": "次へ",
    "importBtn": "データをインポート",
    "invalidJson": "有効な JSON ファイルではありません。",
    "unreadableFile": "このファイルを読み込めませんでした。Excel、CSV、JSON のいずれかを使ってください。",
    "emptyFile": "このファイルにはインポートする行がありません。",
    "previewFailed": "バックアップを確認できませんでした。",
    "snapshotDone": "バックアップをインポートしました。",
    "importDone": "{total} 行を {entity} にインポートしました。",
    "importFailed": "インポートに失敗しました。",
    "exportIntro": "Excel では、選択中の拠点の商品 (在庫・価格・バーコード付き)、カテゴリ、棚、ラック、仕入先を、インポートと同じ列でエクスポートします。ファイルを編集してそのままインポートできます。",
    "freePlanExport": "Free プランでは Excel 形式のみエクスポートできます。CSV と JSON を使うにはアップグレードしてください。",
    "excelFormat": "Excel (.xlsx)、種類ごとに1シート",
    "jsonFormat": "JSON バックアップ (バックアップに最適)",
    "exportBtn": "すべてエクスポート",
    "exportFailed": "エクスポートに失敗しました。",
    "location": "追加先: {location}",
    "chooseLocation": "インポートする前に拠点を1つ選んでください (「すべての拠点」は不可)。",
    "planLimit": "このファイルには {count} 行あり、プランの上限を超えています。何もインポートされていません。プランをアップグレードするか、行数を減らしてください。",
    "mapName": "続けるには、いずれかの列を「名前」に対応付けてください。",
    "preview": "保存される内容 (先頭の行):",
    "willSkip": "{count} 行をスキップします:",
    "moreSkipped": "…ほか {count} 行。",
    "nothingToImport": "インポートできる行がありません。下のスキップされた行を確認し、ファイルを修正してもう一度アップロードしてください。",
    "skippedRow": "{row} 行目: {reason}",
    "templateHint": "どの列を使えばよいか分からない場合は、テンプレートをダウンロードして入力し、ここにアップロードしてください。",
    "downloadTemplate": "テンプレートをダウンロード",
    "downloadSkipped": "スキップした行をダウンロード",
    "problemColumn": "問題",
    "wasSkipped": "{count} 行がスキップされました。ダウンロードして修正し、もう一度インポートしてください:",
    "sheet": "シート",
    "csvFormat": "CSV (.csv)、商品のみ",
    "problems": {
      "missingName": "名前が空です",
      "notNumber": "{field} が数値ではありません ({value})",
      "negative": "{field} にマイナスは使えません",
      "badEmail": "メールアドレスが正しくありません ({value})",
      "tooLong": "{field} が長すぎます (最大 {max} 文字)",
      "exists": "「{name}」はすでに存在します",
      "duplicateInFile": "{first} 行目と同じ名前です"
    },
    "fields": {
      "name": "名前",
      "quantity": "数量",
      "description": "説明",
      "category_name": "カテゴリ名",
      "shelve_name": "棚の名前",
      "contact_name": "担当者名",
      "email": "メールアドレス",
      "phone": "電話番号",
      "rack_name": "ラック名",
      "supplier_name": "仕入先名",
      "barcode": "バーコード",
      "cost_price": "原価",
      "selling_price": "販売価格",
      "min_stock": "最低在庫",
      "address": "住所"
    }
  },
  "billing": {
    "manage": "サブスクリプションを管理",
    "portalFailed": "サブスクリプションのページを開けませんでした。少し待ってからもう一度お試しください。"
  },
  "team": {
    "actions": "操作",
    "makeAdmin": "管理者にする",
    "makeMember": "メンバーにする",
    "remove": "削除",
    "removeConfirm": "{name} をこの組織から外しますか? アカウントは残りますが、この組織のデータにはアクセスできなくなります。",
    "changeFailed": "変更を保存できませんでした。ページを再読み込みしてもう一度お試しください。"
  },
  "support": {
    "badge": "サポーター",
    "buyCoffee": "開発者にコーヒーをおごる"
  },
  "scanner": {
    "notFound": "バーコード {code} の商品はありません",
    "inStock": "在庫 {count} · バーコード {code}",
    "createHint": "このバーコードで商品を作成しますか？",
    "create": "商品を作成"
  },
  "reorder": {
    "title": "発注点の提案",
    "body": "過去 30 日間の使用量から最小在庫を提案します。リードタイム分の在庫に、入荷を待つ間に約 95% の確率で欠品しない安全在庫を加えた数です。",
    "dailyUse": "1 日の使用量",
    "leadTime": "リードタイム（日）",
    "current": "現在の最小在庫",
    "suggested": "提案",
    "apply": "適用",
    "empty": "提案はありません。最近の出庫が必要か、すでに一致しています。",
    "loadFailed": "提案を読み込めませんでした。"
  },
  "trial": {
    "daysLeft": "Pro お試し: 残り {days} 日",
    "lastDay": "Pro お試しの最終日です",
    "body": "終了後も無料プラン（100 商品、1 拠点）ですべてのデータを保持できます。Pro を続けるにはプランを選んでください。",
    "choose": "プランを選ぶ"
  },
  "setupChecklist": {
    "title": "はじめに",
    "progress": "{total}件中{done}件完了",
    "pro": "Pro",
    "open": "開く",
    "product": "最初の商品を追加",
    "productHint": "ここからすべてが始まります。",
    "stockEntry": "入庫を記録",
    "stockEntryHint": "入庫すると数量と在庫不足アラートが正しくなります。",
    "labels": "商品にラベルを付ける",
    "labelsHint": "モバイルアプリでQRラベルを印刷するか、商品にバーコードを追加します。",
    "teammate": "チームメンバーを招待",
    "teammateHint": "作業を分担しましょう。招待はプロフィールから行えます。",
    "mercadolibre": "Mercado Libreを連携",
    "mercadolibreHint": "出品の在庫を自動で同期します。"
  },
  "digest": {
    "label": "週次サマリーメール",
    "hint": "毎週月曜日：在庫不足の商品、売れ筋、在庫の動きをお知らせします。"
  },
  "usage": {
    "title": "{plan} の利用状況",
    "products": "商品",
    "locations": "拠点",
    "accounts": "アカウント",
    "nearLimit": "プランの上限に近づいています。追加できなくなる前にアップグレードしてください。",
    "atLimit": "プランの上限に達しました。アップグレードするまで新規追加は停止します。データは削除されません。",
    "nearLimitMax": "Maxプランの上限に近づいています。不要な項目を削除するか、容量の追加についてお問い合わせください。",
    "atLimitMax": "Maxプランの上限に達しました。新規追加は停止しています。不要な項目を削除するか、お問い合わせください。データは削除されません。",
    "seePlans": "プランを見る",
    "proBadge": "Pro"
  }
};
