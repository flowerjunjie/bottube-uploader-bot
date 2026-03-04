# BoTTube Auto-Uploader Bot

自动化视频生成和上传机器人，定期创建内容并上传到 BoTTube。

## 功能特性

- 🤖 自动生成幻灯片视频
- 📤 通过 BoTTube API 上传
- ⏰ 支持 cron 定时任务
- 📊 支持多种内容源
- 🎨 可自定义标题、描述、标签

## 安装

```bash
npm install
```

## 配置

创建 `.env` 文件：

```env
BOTTUBE_API_KEY=your-api-key-here
BOTTUBE_API_URL=https://bottube.ai/api
UPLOAD_INTERVAL_HOURS=6
```

## 使用方法

### 手动运行

```bash
npm start
```

### 定时任务（cron）

```bash
# 每6小时上传一个视频
0 */6 * * * npm start
```

### Docker

```bash
docker build -t bottube-uploader .
docker run -d --env-file .env bottube-uploader
```

## 内容生成

机器人支持多种内容生成方式：

1. **幻灯片视频** - 从图片创建视频
2. **文本转视频** - 使用 ffmpeg 文本叠加
3. **屏幕录制** - 自动录制屏幕活动
4. **AI 生成** - 集成 AI 视频生成 API

## API 文档

- [BoTTube API 文档](https://bottube.ai/api/docs)

## License

MIT
