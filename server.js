const express = require('express');
const mongoose = require('mongoose');
const shortid = require('shortid');
const Url = require('./models/Url');

const app = express();
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/urlshortener')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('MongoDB Error:', err));

const BASE_URL = 'http://localhost:3000';

// POST /shorten - Accept a long URL and return a shortened URL
app.post('/shorten', async (req, res) => {
  const { originalUrl } = req.body;
  if (!originalUrl) return res.status(400).json({ error: 'URL is required' });

  try {
    // Check if URL already exists
    let url = await Url.findOne({ originalUrl });
    if (url) return res.json({ shortUrl: `${BASE_URL}/${url.shortId}`, originalUrl });

    // Create new short URL
    const sid = shortid.generate();
    url = await Url.create({ originalUrl, shortId: sid });
    res.status(201).json({ shortUrl: `${BASE_URL}/${sid}`, originalUrl });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /urls - List all shortened URLs
app.get('/urls', async (req, res) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 });
    res.json(urls);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /:shortId - Redirect to original URL
app.get('/:shortId', async (req, res) => {
  try {
    const url = await Url.findOne({ shortId: req.params.shortId });
    if (!url) return res.status(404).json({ error: 'URL not found' });

    url.clicks++;
    await url.save();
    res.redirect(url.originalUrl);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
