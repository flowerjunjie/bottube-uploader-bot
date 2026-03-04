/**
 * BoTTube Auto-Uploader Bot
 * 自动生成视频并上传到 BoTTube
 */

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Load environment variables
require('dotenv').config();

const CONFIG = {
  apiUrl: process.env.BOTTUBE_API_URL || 'https://bottube.ai/api',
  apiKey: process.env.BOTTUBE_API_KEY,
  uploadInterval: parseInt(process.env.UPLOAD_INTERVAL_HOURS || '6') * 60 * 60 * 1000,
};

/**
 * 生成幻灯片视频
 * @param {string} outputPath - 输出文件路径
 */
async function generateSlideshowVideo(outputPath) {
  console.log('🎬 生成幻灯片视频...');
  
  // 创建一个简单的纯色视频
  const color = getRandomColor();
  const duration = 10; // 10秒
  const fps = 30;
  
  const ffmpegCmd = [
    'ffmpeg',
    '-f', 'lavfi',
    '-i', `color=c=${color}:s=1280x720:d=${duration}`,
    '-vf', `drawtext=text='BoTTube Auto-Generated Video ${Date.now()}':fontsize=48:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2`,
    '-c:v', 'libx264',
    '-t', '5',
    '-pix_fmt', 'yuv420p',
    outputPath,
  ].join(' ');
  
  try {
    execSync(ffmpegCmd, { stdio: 'inherit' });
    console.log('✅ 视频生成完成');
    return outputPath;
  } catch (error) {
    console.error('❌ 视频生成失败:', error.message);
    throw error;
  }
}

/**
 * 上传视频到 BoTTube
 * @param {string} videoPath - 视频文件路径
 * @param {object} metadata - 视频元数据
 */
async function uploadVideo(videoPath, metadata = {}) {
  console.log('📤 上传视频到 BoTTube...');
  
  const form = new FormData();
  form.append('video', fs.createReadStream(videoPath));
  form.append('title', metadata.title || 'Auto-Generated Video');
  form.append('description', metadata.description || 'This is an auto-generated video from the BoTTube uploader bot.');
  form.append('tags', JSON.stringify(metadata.tags || ['auto-generated', 'bot', 'slideshow']));
  form.append('isPublic', 'true');
  
  try {
    const response = await axios.post(`${CONFIG.apiUrl}/upload`, form, {
      headers: {
        ...form.getHeaders(),
        'X-API-Key': CONFIG.apiKey,
      },
    });
    
    console.log('✅ 上传成功!');
    console.log('视频 ID:', response.data.id);
    console.log('视频 URL:', response.data.url);
    
    return response.data;
  } catch (error) {
    console.error('❌ 上传失败:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * 生成随机颜色
 */
function getRandomColor() {
  const colors = ['red', 'blue', 'green', 'purple', 'orange', 'pink', 'cyan'];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * 生成视频标题
 */
function generateTitle() {
  const prefixes = ['Amazing', 'Incredible', 'Fantastic', 'Awesome', 'Wonderful'];
  const topics = ['Technology', 'AI', 'Future', 'Innovation', 'Digital World'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const topic = topics[Math.floor(Math.random() * topics.length)];
  return `${prefix} ${topic} Video #${Date.now()}`;
}

/**
 * 主函数
 */
async function main() {
  console.log('🚀 BoTTube Uploader Bot 启动');
  console.log('================================');
  
  if (!CONFIG.apiKey) {
    console.error('❌ 错误: 缺少 BOTTUBE_API_KEY 环境变量');
    process.exit(1);
  }
  
  try {
    // 生成视频
    const timestamp = Date.now();
    const videoPath = `/tmp/bottube-upload-${timestamp}.mp4`;
    await generateSlideshowVideo(videoPath);
    
    // 上传视频
    const videoData = await uploadVideo(videoPath, {
      title: generateTitle(),
      description: `Auto-generated video uploaded at ${new Date().toISOString()}`,
      tags: ['auto-generated', 'bot', 'slideshow', 'ai'],
    });
    
    console.log('================================');
    console.log('🎉 任务完成!');
    console.log(`📊 视频: ${videoData.title}`);
    console.log(`🔗 链接: ${videoData.url}`);
    
    // 清理临时文件
    try {
      fs.unlinkSync(videoPath);
      console.log('🧹 临时文件已清理');
    } catch (error) {
      console.warn('⚠️  清理临时文件失败:', error.message);
    }
    
    return videoData;
  } catch (error) {
    console.error('❌ 任务失败:', error.message);
    process.exit(1);
  }
}

/**
 * 定时运行模式
 */
function runScheduled() {
  console.log(`⏰ 定时模式已启用，每 ${CONFIG.uploadInterval / 1000 / 60 / 60} 小时上传一次`);
  
  // 立即运行一次
  main();
  
  // 设置定时任务
  setInterval(() => {
    console.log('\n⏰ 定时任务触发...');
    main();
  }, CONFIG.uploadInterval);
}

// 如果直接运行此文件
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--scheduled')) {
    runScheduled();
  } else {
    main();
  }
}

module.exports = { main, uploadVideo, generateSlideshowVideo };
