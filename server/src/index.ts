import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 路由导入
import userRoutes from "./routes/users";
import walletRoutes from "./routes/wallets";
import assetRoutes from "./routes/assets";
import stakeRoutes from "./routes/stake";
import c2cRoutes from "./routes/c2c";
import kycRoutes from "./routes/kyc";
import referralRoutes from "./routes/referral";
import priceRoutes from "./routes/prices";
import adminRoutes from "./routes/admin";
import configRoutes from "./routes/config";
import uploadRoutes from "./routes/upload";
import paymentInfoRoutes from "./routes/payment-info";
import supportRoutes from "./routes/support";
import plazaRoutes from "./routes/plaza";

const app = express();
const port = process.env.PORT || 9091;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// 管理后台静态文件服务
app.use('/admin', express.static(path.join(__dirname, '../public/admin')));

// 管理后台 SPA 路由处理
app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/admin/index.html'));
});

// 健康检查
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API 路由
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/wallets', walletRoutes);
app.use('/api/v1/assets', assetRoutes);
app.use('/api/v1/stake', stakeRoutes);
app.use('/api/v1/c2c', c2cRoutes);
app.use('/api/v1/kyc', kycRoutes);
app.use('/api/v1/referral', referralRoutes);
app.use('/api/v1/prices', priceRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/config', configRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/payment-info', paymentInfoRoutes);
app.use('/api/v1/support', supportRoutes);
app.use('/api/v1/plaza', plazaRoutes);

// 错误处理中间件
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}/`);
});
