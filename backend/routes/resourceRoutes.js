const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const resourceController = require('../controllers/resourceController');

// Get all resources
router.get('/', auth, resourceController.getResources);

// Get resource by ID
router.get('/:id', auth, resourceController.getResourceById);

// Create resource
router.post('/', auth, resourceController.createResource);

// Update resource
router.put('/:id', auth, resourceController.updateResource);

// Delete resource
router.delete('/:id', auth, resourceController.deleteResource);

// Track download
router.post('/:id/download', auth, resourceController.downloadResource);

module.exports = router;
