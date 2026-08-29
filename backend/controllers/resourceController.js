const Resource = require('../models/Resource');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Get all resources with filtering
exports.getResources = async (req, res) => {
  try {
    const filter = {};
    if (req.query.courseId) {
      filter.course = req.query.courseId;
    }
    if (req.query.type) {
      filter.type = req.query.type;
    }
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const resources = await Resource.find(filter)
      .populate('course', 'title code')
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(resources);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to load resources' });
  }
};

// Get single resource by ID
exports.getResourceById = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('course', 'title code')
      .populate('uploadedBy', 'name email');

    if (!resource) {
      return res.status(404).json({ msg: 'Resource not found' });
    }

    res.json(resource);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to load resource' });
  }
};

// Create new resource
exports.createResource = async (req, res) => {
  try {
    const { title, description, type, course, fileUrl, downloadUrl } = req.body;
    const userId = req.user.id;

    // Validation
    if (!title || !type || !course) {
      return res.status(400).json({ msg: 'Please provide title, type, and course' });
    }

    const resource = new Resource({
      title,
      description,
      type,
      course,
      uploadedBy: userId,
      fileUrl: fileUrl || downloadUrl || `uploads/sample-${type.toLowerCase()}.pdf`,
      downloadUrl: downloadUrl || fileUrl || `uploads/sample-${type.toLowerCase()}.pdf`,
      downloadsCount: 0,
    });

    await resource.save();
    await resource.populate('course', 'title code');
    await resource.populate('uploadedBy', 'name email');

    res.status(201).json(resource);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to create resource' });
  }
};

// Update resource
exports.updateResource = async (req, res) => {
  try {
    const { title, description, type, course, fileUrl } = req.body;
    const resourceId = req.params.id;

    let resource = await Resource.findById(resourceId);

    if (!resource) {
      return res.status(404).json({ msg: 'Resource not found' });
    }

    // Check if user is the uploader or admin
    if (resource.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Not authorized to update this resource' });
    }

    // Update fields
    if (title) resource.title = title;
    if (description) resource.description = description;
    if (type) resource.type = type;
    if (course) resource.course = course;
    if (fileUrl) resource.fileUrl = fileUrl;

    await resource.save();
    await resource.populate('course', 'title code');
    await resource.populate('uploadedBy', 'name email');

    res.json(resource);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to update resource' });
  }
};

// Delete resource
exports.deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ msg: 'Resource not found' });
    }

    // Check if user is the uploader or admin
    if (resource.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Not authorized to delete this resource' });
    }

    // Delete file if it exists locally
    if (resource.fileUrl && resource.fileUrl.startsWith('uploads/')) {
      const filePath = path.join(__dirname, '..', resource.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Resource.findByIdAndDelete(req.params.id);

    res.json({ msg: 'Resource deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to delete resource' });
  }
};

// Track resource download
exports.downloadResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ msg: 'Resource not found' });
    }

    // Increment download count
    resource.downloadsCount = (resource.downloadsCount || 0) + 1;
    await resource.save();

    // Return download info
    res.json({
      msg: 'Download tracked',
      resource,
      downloadUrl: resource.downloadUrl || resource.fileUrl,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to track download' });
  }
};
