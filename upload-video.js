import { v2 as cloudinary } from 'cloudinary';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Cloudinary with environment variables or default config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dg8zbx8ja',
  api_key: process.env.CLOUDINARY_API_KEY || '786132871474775',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'kog6Xa6VWFa1HQCMEzWD9zhI6Lo'
});

async function uploadVideo(filePath, folder = 'Exercises') {
  try {
    console.log('Uploading video:', filePath);

    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: 'video',
      folder: folder,
      public_id: path.basename(filePath, path.extname(filePath)).replace(/\s+/g, '_'),
      overwrite: true
    });

    console.log('Upload successful!');
    console.log('Public ID:', result.public_id);
    console.log('URL:', result.secure_url);
    console.log('Duration:', result.duration + 's');
    console.log('Format:', result.format);
    console.log('Size:', (result.bytes / 1024 / 1024).toFixed(2) + 'MB');

    return result;
  } catch (error) {
    console.error('Error uploading video:', error.message);
    if (error.http_code) {
      console.error('HTTP Status:', error.http_code);
    }
    throw error;
  }
}

// Run upload if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const videoPath = process.argv[2];
  if (!videoPath) {
    console.error('Please provide a video file path');
    process.exit(1);
  }

  uploadVideo(videoPath)
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { uploadVideo };