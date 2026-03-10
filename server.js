require('dotenv').config();
const express = require('express');
const { Track, setupDatabase, closeDatabase } = require('./database/setup');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// ========== ROOT ROUTE ==========

/**
 * GET /
 * Welcome endpoint with API documentation
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Music Library API',
    version: '1.0.0',
    endpoints: {
      'GET /api/tracks': 'Get all tracks',
      'GET /api/tracks/:id': 'Get a specific track by id',
      'POST /api/tracks': 'Create a new track',
      'PUT /api/tracks/:id': 'Update a track by id',
      'DELETE /api/tracks/:id': 'Delete a track by id',
    },
  });
});

// ========== API ENDPOINTS ==========

/**
 * GET /api/tracks
 * Returns all tracks in the database
 */
app.get('/api/tracks', async (req, res) => {
  try {
    const tracks = await Track.findAll();
    res.status(200).json({
      success: true,
      message: 'All tracks retrieved successfully.',
      data: tracks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving tracks.',
      error: error.message,
    });
  }
});

/**
 * GET /api/tracks/:id
 * Returns a single track by id
 */
app.get('/api/tracks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const track = await Track.findByPk(id);

    if (!track) {
      return res.status(404).json({
        success: false,
        message: `Track with id ${id} not found.`,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Track retrieved successfully.',
      data: track,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving track.',
      error: error.message,
    });
  }
});

/**
 * POST /api/tracks
 * Create a new track with validation
 */
app.post('/api/tracks', async (req, res) => {
  try {
    const { songTitle, artistName, albumName, genre, duration, releaseYear } = req.body;

    // Input validation for required fields
    const requiredFields = ['songTitle', 'artistName', 'albumName', 'genre'];
    const missingFields = requiredFields.filter(field => !req.body[field] || req.body[field].trim() === '');

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }

    // Create new track
    const newTrack = await Track.create({
      songTitle,
      artistName,
      albumName,
      genre,
      duration,
      releaseYear,
    });

    res.status(201).json({
      success: true,
      message: 'Track created successfully.',
      data: newTrack,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating track.',
      error: error.message,
    });
  }
});

/**
 * PUT /api/tracks/:id
 * Update an existing track by id
 */
app.put('/api/tracks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { songTitle, artistName, albumName, genre, duration, releaseYear } = req.body;

    // Check if track exists
    const track = await Track.findByPk(id);

    if (!track) {
      return res.status(404).json({
        success: false,
        message: `Track with id ${id} not found.`,
      });
    }

    // Update track with provided fields
    await track.update({
      songTitle: songTitle || track.songTitle,
      artistName: artistName || track.artistName,
      albumName: albumName || track.albumName,
      genre: genre || track.genre,
      duration: duration !== undefined ? duration : track.duration,
      releaseYear: releaseYear !== undefined ? releaseYear : track.releaseYear,
    });

    res.status(200).json({
      success: true,
      message: 'Track updated successfully.',
      data: track,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating track.',
      error: error.message,
    });
  }
});

/**
 * DELETE /api/tracks/:id
 * Delete a track by id
 */
app.delete('/api/tracks/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if track exists before attempting to delete
    const track = await Track.findByPk(id);

    if (!track) {
      return res.status(404).json({
        success: false,
        message: `Track with id ${id} not found.`,
      });
    }

    // Delete the track
    await track.destroy();

    res.status(200).json({
      success: true,
      message: `Track with id ${id} deleted successfully.`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting track.',
      error: error.message,
    });
  }
});

// ========== SERVER INITIALIZATION ==========

// Start server
async function startServer() {
  try {
    // Initialize database connection
    await setupDatabase();

    // Start listening
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await closeDatabase();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server');
  await closeDatabase();
  process.exit(0);
});

// Start the server
startServer();
