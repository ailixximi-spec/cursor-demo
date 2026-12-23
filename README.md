# 流光林 · Lumen Grove

可在浏览器中游玩的横版跳跃 Demo（Vite + Phaser 3 + TypeScript）。

同仓库另有独立项目 [`hr-portfolio/`](hr-portfolio/)：段明立 HR 求职单页（React + Vite），本地预览见该目录 README。

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开终端提示的地址（默认 `http://localhost:5173`）。

## 操作

| 操作 | 按键 |
|------|------|
| 移动 | ← → 或 A D |
| 跳跃 | 空格 / ↑ / W |
| 重开 | R |

## 生产构建与分享链接

```bash
npm run build
npm run preview -- --host
```

构建产物在 `dist/`。已配置 [`netlify.toml`](netlify.toml) 与 [`vercel.json`](vercel.json)。

### 部署成公网 URL（任选其一）

1. **Netlify Drop（最快）**  
   打开 [app.netlify.com/drop](https://app.netlify.com/drop)，把整个 `dist` 文件夹拖进去，立刻得到可分享链接。

2. **Vercel**  
   ```bash
   npx vercel --yes
   ```

3. **GitHub Pages**  
   把仓库推到 GitHub 后，用 Actions 或 `peaceiris/actions-gh-pages` 发布 `dist`；`vite.config.ts` 已设置 `base: './'`，适合 Pages。

本地预览默认：`http://127.0.0.1:4173/`
