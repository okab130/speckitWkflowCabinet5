# React+Express 企業基幹業務アプリケーション 画面デザインガイドライン（要約版）

> **対象**: 企業基幹業務システム（spec-kit）  
> **技術スタック**: React 18+ / Express 4+ / Node.js / TypeScript  
> **AI推論最適化**: 要点を凝縮した実装ガイド

---

## 🎯 基本方針

### デザインコンセプト
- **企業向けモダンUI**: 直感的操作・高い生産性
- **一貫性**: 統一されたデザインシステム
- **拡張性**: コンポーネント再利用・保守性重視
- **パフォーマンス**: 大量データ処理・レスポンス最適化

---

## 📦 推奨ライブラリ構成

### フロントエンド（React）
```bash
# React基盤
npm install react@18.2.0 react-dom@18.2.0 react-router-dom@6.20.0
npm install -D typescript@5.3.3 @types/react @types/react-dom

# 状態管理
npm install zustand@4.4.7  # シンプルで高速

# UIフレームワーク（企業向け最適）
npm install antd@5.12.0  # Ant Design - 企業システムに最適
npm install @ant-design/icons@5.2.6

# フォーム管理
npm install react-hook-form@7.49.2 zod@3.22.4 @hookform/resolvers@3.3.3
```

### バックエンド（Express）
```bash
# Express基盤
npm install express@4.18.2
npm install -D @types/express

# セキュリティ
npm install helmet@7.1.0  # セキュリティヘッダー
npm install cors@2.8.5  # CORS設定
npm install express-rate-limit@7.1.5  # レート制限
npm install express-validator@7.0.1  # 入力検証

# 認証
npm install jsonwebtoken@9.0.2 bcrypt@5.1.1
npm install -D @types/jsonwebtoken @types/bcrypt

# セッション管理
npm install express-session@1.17.3 connect-redis@7.1.0
npm install -D @types/express-session

# データベース（PostgreSQL推奨）
npm install pg@8.11.3 typeorm@0.3.17
npm install -D @types/pg

# ファイル処理
npm install multer@1.4.5-lts.1  # ファイルアップロード
npm install -D @types/multer

# ロギング
npm install winston@3.11.0  # 構造化ログ
npm install morgan@1.10.0  # HTTPリクエストログ
npm install -D @types/morgan

# 環境変数
npm install dotenv@16.3.1

# バリデーション
npm install joi@17.11.0  # スキーマバリデーション
```

### 機能別ライブラリ（共通）
```bash
# データテーブル
npm install @tanstack/react-table@8.11.0  # 高機能・軽量
npm install papaparse@5.4.1 @types/papaparse  # CSV処理

# PDF処理
npm install react-pdf@7.6.0 pdf-lib@1.17.1  # プレビュー・編集
npm install crypto-js@4.2.0 @types/crypto-js  # 暗号化

# ファイル管理
npm install react-dropzone@14.2.3  # ドラッグ&ドロップ

# ガントチャート
npm install gantt-task-react@0.3.9  # 予定・実績管理
npm install date-fns@3.0.0  # 日付操作

# ツリー表示
npm install react-complex-tree@2.3.0  # エクスプローラ風UI

# KANBANボード
npm install @hello-pangea/dnd@16.5.0  # react-beautiful-dnd後継

# チャット
npm install react-markdown@9.0.1  # マークダウン表示
npm install dayjs@1.11.10  # 軽量日時ライブラリ

# API通信
npm install axios@1.6.2 swr@2.2.4  # データフェッチング
```

---

## 🎨 デザインシステム

### カラーパレット（Ant Design拡張）
```typescript
// src/styles/theme.ts
export const themeConfig = {
  token: {
    colorPrimary: '#1677ff',      // プライマリ：アクション
    colorSuccess: '#52c41a',      // 成功
    colorWarning: '#faad14',      // 警告
    colorError: '#ff4d4f',        // エラー
    colorInfo: '#1677ff',         // 情報
    colorBgContainer: '#ffffff',  // 背景
    borderRadius: 6,              // 角丸
    fontSize: 14,                 // 基本フォント
  },
};
```

### レイアウト構造
```tsx
// src/layouts/MainLayout.tsx
import { Layout, Menu } from 'antd';
const { Header, Sider, Content } = Layout;

export const MainLayout = ({ children }) => (
  <Layout style={{ minHeight: '100vh' }}>
    <Header style={{ background: '#001529', padding: '0 24px' }}>
      {/* ヘッダーコンテンツ */}
    </Header>
    <Layout>
      <Sider width={240} theme="light">
        {/* サイドメニュー */}
      </Sider>
      <Content style={{ margin: '24px', padding: 24, background: '#fff' }}>
        {children}
      </Content>
    </Layout>
  </Layout>
);
```

---

## 🛠️ 機能別実装ガイド（フロントエンド）

### 1. タブ構成画面
```tsx
import { Tabs } from 'antd';

const TabsExample = () => (
  <Tabs
    defaultActiveKey="1"
    items={[
      { key: '1', label: '基本情報', children: <BasicInfo /> },
      { key: '2', label: '詳細設定', children: <DetailSettings /> },
      { key: '3', label: '履歴', children: <History /> },
    ]}
  />
);
```

### 2. データテーブル（Ant Design推奨）
```tsx
import { Table, Button } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import Papa from 'papaparse';

interface DataType {
  key: string;
  name: string;
  age: number;
  email: string;
}

const columns: ColumnsType<DataType> = [
  { 
    title: '名前', 
    dataIndex: 'name', 
    sorter: (a, b) => a.name.localeCompare(b.name),
    width: 200,
  },
  { 
    title: '年齢', 
    dataIndex: 'age', 
    sorter: (a, b) => a.age - b.age,
    width: 100,
  },
  { 
    title: 'メール', 
    dataIndex: 'email',
    ellipsis: true,
  },
];

const DataTable = () => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [data, setData] = useState<DataType[]>([]);
  const [loading, setLoading] = useState(false);
  
  // データ取得
  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/users');
      setData(response.data);
    } catch (error) {
      message.error('データ取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  // CSV出力
  const exportCSV = () => {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `export_${new Date().toISOString()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Button onClick={exportCSV} style={{ marginBottom: 16 }}>
        CSV出力
      </Button>
      <Table
        rowSelection={{ 
          selectedRowKeys, 
          onChange: setSelectedRowKeys 
        }}
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={{ pageSize: 50 }}
        scroll={{ y: 600 }}
      />
    </>
  );
};
```

### 3. 添付ファイル機能
```tsx
import { Upload, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import axios from 'axios';

const FileUpload = () => {
  const [fileList, setFileList] = useState<any[]>([]);

  const uploadProps = {
    name: 'file',
    multiple: true,
    fileList,
    customRequest: async ({ file, onSuccess, onError }: any) => {
      const formData = new FormData();
      formData.append('file', file);
      
      try {
        const response = await axios.post('/api/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        onSuccess(response.data);
        message.success(`${file.name} アップロード成功`);
      } catch (error) {
        onError(error);
        message.error(`${file.name} アップロード失敗`);
      }
    },
    onChange: (info: any) => {
      setFileList(info.fileList);
    },
    onRemove: async (file: any) => {
      if (file.response?.id) {
        await axios.delete(`/api/files/${file.response.id}`);
      }
    },
  };

  return (
    <Upload.Dragger {...uploadProps}>
      <p className="ant-upload-drag-icon">
        <InboxOutlined />
      </p>
      <p className="ant-upload-text">ファイルをドラッグ&ドロップ</p>
      <p className="ant-upload-hint">または、クリックしてファイルを選択</p>
    </Upload.Dragger>
  );
};
```

### 4. PDFプレビュー・暗号化
```tsx
import { Document, Page, pdfjs } from 'react-pdf';
import { PDFDocument } from 'pdf-lib';
import CryptoJS from 'crypto-js';

// Workerの設定
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const PDFViewer = ({ url }: { url: string }) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  
  return (
    <div>
      <Document 
        file={url} 
        onLoadSuccess={({ numPages }) => setNumPages(numPages)}
      >
        <Page pageNumber={pageNumber} />
      </Document>
      <div>
        <Button 
          disabled={pageNumber <= 1}
          onClick={() => setPageNumber(pageNumber - 1)}
        >
          前へ
        </Button>
        <span>
          {pageNumber} / {numPages}
        </span>
        <Button 
          disabled={pageNumber >= numPages}
          onClick={() => setPageNumber(pageNumber + 1)}
        >
          次へ
        </Button>
      </div>
    </div>
  );
};

// PDF暗号化
const encryptPDF = async (pdfBytes: Uint8Array, password: string) => {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  pdfDoc.encrypt({
    userPassword: password,
    ownerPassword: password,
  });
  return await pdfDoc.save();
};

// ファイル暗号化（汎用）
const encryptFile = (file: File, password: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const encrypted = CryptoJS.AES.encrypt(
          e.target.result as string,
          password
        ).toString();
        resolve(encrypted);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
```

### 5. ガントチャート
```tsx
import { Gantt, Task, ViewMode } from 'gantt-task-react';
import 'gantt-task-react/dist/index.css';

interface GanttTask extends Task {
  planned?: { start: Date; end: Date };
  actual?: { start: Date; end: Date };
}

const GanttChart = () => {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Day);
  const [tasks, setTasks] = useState<GanttTask[]>([]);

  useEffect(() => {
    // バックエンドからタスク取得
    const fetchTasks = async () => {
      const response = await axios.get('/api/tasks');
      setTasks(response.data.map((task: any) => ({
        id: task.id,
        name: task.name,
        start: new Date(task.start),
        end: new Date(task.end),
        type: 'task',
        progress: task.progress,
        planned: task.planned,
        actual: task.actual,
      })));
    };
    fetchTasks();
  }, []);

  const handleTaskChange = async (task: Task) => {
    // タスク更新をバックエンドに送信
    await axios.put(`/api/tasks/${task.id}`, task);
    setTasks(tasks.map(t => t.id === task.id ? task as GanttTask : t));
  };

  return (
    <div>
      <Select value={viewMode} onChange={setViewMode}>
        <Option value={ViewMode.Day}>日</Option>
        <Option value={ViewMode.Week}>週</Option>
        <Option value={ViewMode.Month}>月</Option>
      </Select>
      <Gantt
        tasks={tasks}
        viewMode={viewMode}
        locale="ja"
        listCellWidth="200px"
        onDateChange={handleTaskChange}
        onProgressChange={handleTaskChange}
      />
    </div>
  );
};
```

### 6. エクスプローラ風UI
```tsx
import { Tree, List, Card } from 'antd';
import type { DataNode } from 'antd/es/tree';
import { FolderOutlined, FileOutlined } from '@ant-design/icons';

const FileExplorer = () => {
  const [treeData, setTreeData] = useState<DataNode[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);
  const [fileList, setFileList] = useState<any[]>([]);

  useEffect(() => {
    // ディレクトリ構造を取得
    const fetchTree = async () => {
      const response = await axios.get('/api/files/tree');
      setTreeData(response.data);
    };
    fetchTree();
  }, []);

  const handleSelect = async (keys: React.Key[]) => {
    setSelectedKeys(keys);
    if (keys.length > 0) {
      // 選択されたフォルダのファイル一覧を取得
      const response = await axios.get(`/api/files?folderId=${keys[0]}`);
      setFileList(response.data);
    }
  };

  return (
    <div style={{ display: 'flex', height: '600px' }}>
      <div style={{ width: 300, borderRight: '1px solid #f0f0f0' }}>
        <Tree
          treeData={treeData}
          selectedKeys={selectedKeys}
          onSelect={handleSelect}
          showIcon
          defaultExpandAll
        />
      </div>
      <div style={{ flex: 1, padding: 24, overflow: 'auto' }}>
        <List
          grid={{ gutter: 16, column: 4 }}
          dataSource={fileList}
          renderItem={(file: any) => (
            <List.Item>
              <Card hoverable>
                {file.type === 'folder' ? (
                  <FolderOutlined style={{ fontSize: 48 }} />
                ) : (
                  <FileOutlined style={{ fontSize: 48 }} />
                )}
                <div>{file.name}</div>
              </Card>
            </List.Item>
          )}
        />
      </div>
    </div>
  );
};
```

### 7. KANBANボード
```tsx
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card } from 'antd';

interface Task {
  id: string;
  content: string;
  assignee?: string;
}

interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

const KanbanBoard = () => {
  const [columns, setColumns] = useState<Record<string, Column>>({});
  const [tasks, setTasks] = useState<Record<string, Task>>({});

  useEffect(() => {
    // カンバンデータを取得
    const fetchKanban = async () => {
      const response = await axios.get('/api/kanban');
      setColumns(response.data.columns);
      setTasks(response.data.tasks);
    };
    fetchKanban();
  }, []);

  const onDragEnd = async (result: any) => {
    const { source, destination, draggableId } = result;
    
    if (!destination) return;
    if (source.droppableId === destination.droppableId && 
        source.index === destination.index) return;

    const startColumn = columns[source.droppableId];
    const finishColumn = columns[destination.droppableId];

    if (startColumn === finishColumn) {
      const newTaskIds = Array.from(startColumn.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);

      const newColumn = { ...startColumn, taskIds: newTaskIds };
      setColumns({ ...columns, [newColumn.id]: newColumn });
    } else {
      const startTaskIds = Array.from(startColumn.taskIds);
      startTaskIds.splice(source.index, 1);
      const newStart = { ...startColumn, taskIds: startTaskIds };

      const finishTaskIds = Array.from(finishColumn.taskIds);
      finishTaskIds.splice(destination.index, 0, draggableId);
      const newFinish = { ...finishColumn, taskIds: finishTaskIds };

      setColumns({
        ...columns,
        [newStart.id]: newStart,
        [newFinish.id]: newFinish,
      });
    }

    // バックエンドに更新を送信
    await axios.put('/api/kanban/move', {
      taskId: draggableId,
      sourceColumn: source.droppableId,
      destColumn: destination.droppableId,
      destIndex: destination.index,
    });
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div style={{ display: 'flex', gap: 16 }}>
        {Object.values(columns).map((column) => (
          <div key={column.id} style={{ minWidth: 300 }}>
            <h3>{column.title}</h3>
            <Droppable droppableId={column.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    background: snapshot.isDraggingOver ? '#f0f0f0' : 'transparent',
                    padding: 8,
                    minHeight: 500,
                  }}
                >
                  {column.taskIds.map((taskId, index) => {
                    const task = tasks[taskId];
                    return (
                      <Draggable key={taskId} draggableId={taskId} index={index}>
                        {(provided) => (
                          <Card
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{ marginBottom: 8 }}
                          >
                            {task.content}
                          </Card>
                        )}
                      </Draggable>
                    );
                  })}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
};
```

### 8. チャット機能
```tsx
import { Input, Avatar, List } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import dayjs from 'dayjs';
import { useEffect, useRef } from 'react';

interface Message {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: Date;
}

const ChatComponent = ({ roomId }: { roomId: string }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // メッセージ取得
  useEffect(() => {
    const fetchMessages = async () => {
      const response = await axios.get(`/api/chat/${roomId}/messages`);
      setMessages(response.data);
    };
    fetchMessages();

    // WebSocketまたはポーリングで新着メッセージを取得
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [roomId]);

  // 自動スクロール
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    try {
      const response = await axios.post(`/api/chat/${roomId}/messages`, {
        content: input,
      });
      
      setMessages([...messages, response.data]);
      setInput('');
    } catch (error) {
      message.error('メッセージの送信に失敗しました');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '600px' }}>
      <List
        dataSource={messages}
        renderItem={(msg) => (
          <List.Item>
            <List.Item.Meta
              avatar={<Avatar>{msg.userName[0]}</Avatar>}
              title={`${msg.userName} - ${dayjs(msg.timestamp).format('HH:mm')}`}
              description={<ReactMarkdown>{msg.content}</ReactMarkdown>}
            />
          </List.Item>
        )}
        style={{ flex: 1, overflow: 'auto', padding: 16 }}
      />
      <div ref={messagesEndRef} />
      <div style={{ padding: 16, borderTop: '1px solid #f0f0f0' }}>
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onPressEnter={sendMessage}
          suffix={<SendOutlined onClick={sendMessage} style={{ cursor: 'pointer' }} />}
          placeholder="メッセージを入力..."
        />
      </div>
    </div>
  );
};
```

---

## 🔌 Express バックエンド実装

### 基本サーバー設定
```typescript
// src/server.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import dotenv from 'dotenv';
import { logger } from './utils/logger';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ミドルウェア
app.use(helmet()); // セキュリティヘッダー
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg) } }));

// レート制限
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分
  max: 100, // 最大100リクエスト
  message: 'リクエストが多すぎます。後でもう一度お試しください。',
});
app.use('/api/', limiter);

// セッション設定
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24, // 24時間
  },
}));

// ルート
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import fileRoutes from './routes/files';
import taskRoutes from './routes/tasks';
import kanbanRoutes from './routes/kanban';
import chatRoutes from './routes/chat';

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/kanban', kanbanRoutes);
app.use('/api/chat', chatRoutes);

// エラーハンドリング
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
```

### 認証ミドルウェア（JWT）
```typescript
// src/middleware/auth.ts
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: '認証が必要です' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-jwt-secret', (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'トークンが無効です' });
    }
    req.user = user as any;
    next();
  });
};
```

### 認証ルート
```typescript
// src/routes/auth.ts
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';

const router = express.Router();

// ユーザー登録
router.post('/register',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password, name } = req.body;
      
      // 既存ユーザーチェック
      // const existingUser = await User.findOne({ email });
      // if (existingUser) {
      //   return res.status(400).json({ message: 'ユーザーが既に存在します' });
      // }

      // パスワードハッシュ化
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // ユーザー作成（データベース操作）
      // const user = await User.create({ email, password: hashedPassword, name });
      
      res.status(201).json({ message: '登録成功' });
    } catch (error) {
      res.status(500).json({ message: 'サーバーエラー' });
    }
  }
);

// ログイン
router.post('/login',
  body('email').isEmail(),
  body('password').exists(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password } = req.body;
      
      // ユーザー検索
      // const user = await User.findOne({ email });
      // if (!user) {
      //   return res.status(401).json({ message: '認証失敗' });
      // }

      // パスワード検証（仮データ）
      const user = { id: '1', email, password: await bcrypt.hash('password', 10) };
      const isValid = await bcrypt.compare(password, user.password);
      
      if (!isValid) {
        return res.status(401).json({ message: '認証失敗' });
      }

      // JWTトークン生成
      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET || 'your-jwt-secret',
        { expiresIn: '24h' }
      );

      res.json({ token, user: { id: user.id, email: user.email } });
    } catch (error) {
      res.status(500).json({ message: 'サーバーエラー' });
    }
  }
);

export default router;
```

### ファイルアップロードルート
```typescript
// src/routes/files.ts
import express from 'express';
import multer from 'multer';
import path from 'path';
import { authenticateToken } from '../middleware/auth';
import fs from 'fs/promises';

const router = express.Router();

// ファイル保存設定
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB制限
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('許可されていないファイル形式です'));
    }
  },
});

// ファイルアップロード
router.post('/upload', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'ファイルがありません' });
    }

    // データベースにファイル情報を保存
    const fileInfo = {
      id: Date.now().toString(),
      originalName: req.file.originalname,
      filename: req.file.filename,
      path: req.file.path,
      size: req.file.size,
      mimetype: req.file.mimetype,
      uploadedAt: new Date(),
    };

    res.json(fileInfo);
  } catch (error) {
    res.status(500).json({ message: 'ファイルアップロードに失敗しました' });
  }
});

// ファイルダウンロード
router.get('/download/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // データベースからファイル情報を取得
    // const file = await File.findById(id);
    
    // 仮のファイル情報
    const file = {
      path: path.join(__dirname, '../../uploads/sample.pdf'),
      originalName: 'sample.pdf',
    };

    res.download(file.path, file.originalName);
  } catch (error) {
    res.status(500).json({ message: 'ファイルダウンロードに失敗しました' });
  }
});

// ファイル削除
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // データベースからファイル情報を取得して削除
    // const file = await File.findById(id);
    // await fs.unlink(file.path);
    // await file.delete();

    res.json({ message: 'ファイルを削除しました' });
  } catch (error) {
    res.status(500).json({ message: 'ファイル削除に失敗しました' });
  }
});

export default router;
```

### タスク管理ルート
```typescript
// src/routes/tasks.ts
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { body, validationResult } from 'express-validator';

const router = express.Router();

// タスク一覧取得
router.get('/', authenticateToken, async (req, res) => {
  try {
    // データベースからタスクを取得
    const tasks = [
      {
        id: '1',
        name: 'タスクA',
        start: new Date('2024-01-01'),
        end: new Date('2024-01-15'),
        progress: 60,
      },
    ];
    
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'タスク取得に失敗しました' });
  }
});

// タスク作成
router.post('/',
  authenticateToken,
  body('name').notEmpty(),
  body('start').isISO8601(),
  body('end').isISO8601(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, start, end } = req.body;
      
      // タスクをデータベースに保存
      const task = {
        id: Date.now().toString(),
        name,
        start: new Date(start),
        end: new Date(end),
        progress: 0,
      };

      res.status(201).json(task);
    } catch (error) {
      res.status(500).json({ message: 'タスク作成に失敗しました' });
    }
  }
);

// タスク更新
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // データベースのタスクを更新
    // await Task.update(id, updates);

    res.json({ message: 'タスクを更新しました', id });
  } catch (error) {
    res.status(500).json({ message: 'タスク更新に失敗しました' });
  }
});

// タスク削除
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // データベースからタスクを削除
    // await Task.delete(id);

    res.json({ message: 'タスクを削除しました' });
  } catch (error) {
    res.status(500).json({ message: 'タスク削除に失敗しました' });
  }
});

export default router;
```

### ロギング設定
```typescript
// src/utils/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  }));
}
```

---

## 🔗 フロントエンド・バックエンド連携

### API通信設定（React）
```typescript
// src/lib/api.ts
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // クッキーを含める
});

// リクエストインターセプター（JWT認証）
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// レスポンスインターセプター（エラーハンドリング）
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 認証エラー: ログイン画面へリダイレクト
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

### SWRによるデータフェッチング（推奨）
```tsx
import useSWR from 'swr';
import { apiClient } from '@/lib/api';

const fetcher = (url: string) => apiClient.get(url).then(res => res.data);

const DataComponent = () => {
  const { data, error, isLoading, mutate } = useSWR('/users', fetcher, {
    revalidateOnFocus: false, // フォーカス時の再取得無効
    refreshInterval: 30000,   // 30秒ごとに再取得
  });

  if (isLoading) return <Spin />;
  if (error) return <Alert type="error" message="読込エラー" />;

  return (
    <>
      <Button onClick={() => mutate()}>再読込</Button>
      <Table dataSource={data} />
    </>
  );
};
```

---

## 📱 レスポンシブデザイン

### Ant Design Grid System
```tsx
import { Row, Col } from 'antd';

const ResponsiveLayout = () => (
  <Row gutter={[16, 16]}>
    <Col xs={24} sm={12} md={8} lg={6}>
      <Card>コンテンツ1</Card>
    </Col>
    <Col xs={24} sm={12} md={8} lg={6}>
      <Card>コンテンツ2</Card>
    </Col>
    <Col xs={24} sm={12} md={8} lg={6}>
      <Card>コンテンツ3</Card>
    </Col>
  </Row>
);
```

---

## ♿ アクセシビリティ

### 必須対応
- **キーボード操作**: すべての機能をキーボードで操作可能
- **ARIAラベル**: `aria-label`, `aria-describedby`を適切に設定
- **フォーカス管理**: `autoFocus`プロパティで初期フォーカス
- **色コントラスト**: WCAG AA基準準拠（4.5:1以上）

```tsx
<Button
  aria-label="保存"
  tabIndex={0}
  onClick={handleSave}
>
  保存
</Button>
```

---

## ⚡ パフォーマンス最適化

### React側の最適化
1. **遅延ロード**: `React.lazy()` + `Suspense`
```tsx
const HeavyComponent = React.lazy(() => import('./HeavyComponent'));

<Suspense fallback={<Spin />}>
  <HeavyComponent />
</Suspense>
```

2. **仮想スクロール**: 大量データ表示
```tsx
<Table
  virtual
  scroll={{ y: 400 }}
  dataSource={largeDataset}
/>
```

3. **メモ化**: `React.memo`, `useMemo`, `useCallback`
```tsx
const MemoizedComponent = React.memo(({ data }) => {
  const processed = useMemo(() => expensiveOperation(data), [data]);
  const handleClick = useCallback(() => {
    // 処理
  }, []);
  
  return <div onClick={handleClick}>{processed}</div>;
});
```

### Express側の最適化
1. **レスポンス圧縮**
```typescript
import compression from 'compression';
app.use(compression());
```

2. **キャッシング**
```typescript
import apicache from 'apicache';
const cache = apicache.middleware;

router.get('/api/static-data', cache('5 minutes'), (req, res) => {
  res.json(data);
});
```

3. **データベースクエリ最適化**
```typescript
// インデックスの活用
// N+1問題の回避
// ページネーション実装
router.get('/api/users', async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 50;
  const offset = (page - 1) * limit;
  
  // const users = await User.findAll({ limit, offset });
  res.json({ data: users, page, limit });
});
```

---

## 🔒 セキュリティベストプラクティス

### フロントエンド
1. **XSS対策**: Reactのデフォルトエスケープを活用、`dangerouslySetInnerHTML`は最小限に
2. **認証トークン管理**: 
   - localStorage（XSS対策が完全な場合）
   - または httpOnly クッキー（推奨）
3. **入力検証**: Zodスキーマでバリデーション

### バックエンド
1. **CSRF対策**: CSRFトークンの実装
```typescript
import csrf from 'csurf';
const csrfProtection = csrf({ cookie: true });
app.use(csrfProtection);
```

2. **SQLインジェクション対策**: プリペアドステートメント・ORM使用
3. **認証・認可**: JWT + ミドルウェアによる検証
4. **入力検証**: express-validatorで厳格な検証
5. **HTTPS必須**: 本番環境ではHTTPSを強制
6. **CORS適切設定**: 必要なオリジンのみ許可
7. **レート制限**: express-rate-limitでDDoS対策
8. **ログ記録**: winstonで監査ログ保存

```typescript
// 環境変数管理
// .env.example
PORT=3000
NODE_ENV=development
JWT_SECRET=your-secret-key-change-this
SESSION_SECRET=your-session-secret
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
CLIENT_URL=http://localhost:5173
LOG_LEVEL=info
```

---

## 🧪 テスト推奨構成

### フロントエンド
```bash
npm install -D vitest@1.1.0 @testing-library/react@14.1.2
npm install -D @testing-library/jest-dom@6.1.5
```

```tsx
// Example.test.tsx
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

test('renders button', () => {
  render(<Button>Click</Button>);
  expect(screen.getByText('Click')).toBeInTheDocument();
});
```

### バックエンド
```bash
npm install -D jest@29.7.0 supertest@6.3.3
npm install -D @types/jest @types/supertest
```

```typescript
// auth.test.ts
import request from 'supertest';
import app from '../server';

describe('Auth API', () => {
  it('should login successfully', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'password' })
      .expect(200);
    
    expect(response.body).toHaveProperty('token');
  });
});
```

---

## 📐 プロジェクト構造（推奨）

### フロントエンド
```
client/
├── src/
│   ├── components/       # 再利用可能なコンポーネント
│   │   ├── common/      # 汎用コンポーネント
│   │   ├── tables/      # テーブル関連
│   │   ├── charts/      # ガントチャート等
│   │   └── kanban/      # KANBANボード
│   ├── features/        # 機能単位のモジュール
│   │   ├── auth/
│   │   ├── documents/
│   │   └── projects/
│   ├── layouts/         # レイアウトコンポーネント
│   ├── lib/             # ユーティリティ・API
│   ├── hooks/           # カスタムフック
│   ├── store/           # Zustand store
│   ├── types/           # TypeScript型定義
│   └── styles/          # グローバルスタイル
├── public/
└── package.json
```

### バックエンド
```
server/
├── src/
│   ├── routes/          # ルート定義
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   ├── files.ts
│   │   └── tasks.ts
│   ├── middleware/      # ミドルウェア
│   │   ├── auth.ts
│   │   ├── validation.ts
│   │   └── errorHandler.ts
│   ├── models/          # データモデル（TypeORM等）
│   ├── services/        # ビジネスロジック
│   ├── utils/           # ユーティリティ
│   │   ├── logger.ts
│   │   └── helpers.ts
│   ├── config/          # 設定ファイル
│   │   └── database.ts
│   └── server.ts        # エントリポイント
├── uploads/             # アップロードファイル保存先
├── logs/                # ログファイル
├── .env
└── package.json
```

---

## 🎯 AI推論向け重要ポイント

### フロントエンドのコンポーネント実装パターン
```tsx
// 標準的なコンポーネント構造
import { FC } from 'react';
import { Card, Button, Spin, Alert } from 'antd';
import useSWR from 'swr';
import { apiClient } from '@/lib/api';

interface Props {
  id: string;
}

export const FeatureComponent: FC<Props> = ({ id }) => {
  const { data, error, isLoading, mutate } = useSWR(
    `/items/${id}`, 
    (url) => apiClient.get(url).then(res => res.data)
  );

  const handleUpdate = async () => {
    try {
      await apiClient.put(`/items/${id}`, { /* data */ });
      mutate(); // データ再取得
    } catch (error) {
      message.error('更新に失敗しました');
    }
  };

  if (isLoading) return <Spin />;
  if (error) return <Alert type="error" message="エラー" />;

  return (
    <Card title="タイトル">
      <Button onClick={handleUpdate}>更新</Button>
      {/* コンテンツ */}
    </Card>
  );
};
```

### バックエンドのルート実装パターン
```typescript
// 標準的なルート構造
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { body, param, validationResult } from 'express-validator';
import { logger } from '../utils/logger';

const router = express.Router();

router.get('/:id',
  authenticateToken,
  param('id').isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { id } = req.params;
      // const item = await Item.findById(id);
      
      res.json({ /* data */ });
    } catch (error) {
      logger.error('Error fetching item:', error);
      res.status(500).json({ message: 'サーバーエラー' });
    }
  }
);

export default router;
```

### 状態管理パターン（Zustand）
```typescript
// src/store/useStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  name: string;
}

interface Store {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        localStorage.setItem('token', token);
        set({ user, token });
      },
      logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
```

### フォームバリデーション
```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, Input, Button } from 'antd';

const schema = z.object({
  email: z.string().email('メールアドレス形式が不正です'),
  password: z.string().min(8, '8文字以上必要です'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'パスワードが一致しません',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

const LoginForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      const response = await apiClient.post('/auth/login', data);
      // 認証成功処理
    } catch (error) {
      message.error('ログインに失敗しました');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Form.Item validateStatus={errors.email ? 'error' : ''} help={errors.email?.message}>
        <Input {...register('email')} placeholder="メールアドレス" />
      </Form.Item>
      <Form.Item validateStatus={errors.password ? 'error' : ''} help={errors.password?.message}>
        <Input.Password {...register('password')} placeholder="パスワード" />
      </Form.Item>
      <Button type="primary" htmlType="submit">ログイン</Button>
    </form>
  );
};
```

---

## 🚀 デプロイメント

### 環境変数設定
```bash
# フロントエンド (.env)
VITE_API_URL=https://api.example.com/api

# バックエンド (.env)
PORT=3000
NODE_ENV=production
JWT_SECRET=your-production-secret
DATABASE_URL=postgresql://user:password@host:5432/db
CLIENT_URL=https://app.example.com
```

### ビルドスクリプト
```json
// package.json (フロントエンド)
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}

// package.json (バックエンド)
{
  "scripts": {
    "dev": "nodemon src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "jest"
  }
}
```

---

## 📚 参考リンク

- [React](https://react.dev/)
- [Express](https://expressjs.com/)
- [Ant Design](https://ant.design/)
- [TanStack Table](https://tanstack.com/table/latest)
- [React Hook Form](https://react-hook-form.com/)
- [SWR](https://swr.vercel.app/)
- [Zustand](https://zustand-demo.pmnd.rs/)
- [TypeORM](https://typeorm.io/)

---

**最終更新**: 2024-01  
**対象バージョン**: React 18+ / Express 4+ / Node.js 18+
