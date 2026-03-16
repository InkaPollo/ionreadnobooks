require('dotenv').config();
const fs = require('fs');

async function fetchMusicFiles() {
  const storageZone = process.env.BUNNY_STORAGE_ZONE;
  const folderPath = process.env.BUNNY_FOLDER_PATH;
  const pullZone = process.env.BUNNY_PULL_ZONE;
  const accessKey = process.env.BUNNY_ACCESS_KEY;

  const apiUrl = `https://storage.bunnycdn.com/${storageZone}/${folderPath}`;

  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'AccessKey': accessKey
      }
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    // Filter for .mp3 files
    const mp3Files = data.filter(file => file.ObjectName.endsWith('.mp3'));

    // Transform into songs array
    const songs = mp3Files.map(file => {
      const fileName = file.ObjectName.replace('.mp3', '');
      const title = fileName
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
      
      const url = `https://${pullZone}/${folderPath}${file.ObjectName}`;

      return { title, url };
    });

    // Write to playlist.js
    const output = `export const songs = ${JSON.stringify(songs, null, 2)};`;
    fs.writeFileSync('playlist.js', output);

    console.log(`✓ Successfully fetched ${songs.length} songs and saved to playlist.js`);
  } catch (error) {
    console.error('Error fetching music files:', error.message);
    process.exit(1);
  }
}

fetchMusicFiles();