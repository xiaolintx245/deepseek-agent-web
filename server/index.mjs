import { createApp } from './app.mjs';

const PORT = Number(process.env.PORT) || 3001;

const app = createApp();
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║                                                ║
║     ◉ DeepSeek Agent 服务已启动               ║
║                                                ║
║     地址: http://localhost:${PORT}               ║
║     API : http://localhost:${PORT}/api/chat     ║
║                                                ║
╚══════════════════════════════════════════════╝
  `);
});
