const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const facebookController = require('../controllers/facebookController');
const multer = require('multer');
const path = require('path');

// Multer configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// Facebook Webhook
router.get('/webhook', (req, res) => facebookController.verify(req, res));
router.post('/webhook', (req, res) => facebookController.handleWebhook(req, res));
router.get('/facebook/callback', (req, res) => facebookController.handleOAuthCallback(req, res));

// Admin routes
router.get('/', (req, res) => res.redirect('/admin/dashboard'));
router.get('/admin/dashboard', (req, res) => adminController.dashboard(req, res));

// Products
router.get('/admin/products', (req, res) => adminController.products(req, res));
router.post('/admin/products', upload.single('image'), (req, res) => adminController.addProduct(req, res));
router.put('/admin/products/:id', upload.single('image'), (req, res) => adminController.updateProduct(req, res));
router.delete('/admin/products/:id', (req, res) => adminController.deleteProduct(req, res));

// Gifts
router.post('/admin/gifts', upload.single('image'), (req, res) => adminController.addGift(req, res));
router.delete('/admin/gifts/:id', (req, res) => adminController.deleteGift(req, res));

// AI Settings
router.get('/admin/ai-settings', (req, res) => adminController.aiSettings(req, res));
router.post('/admin/settings', (req, res) => adminController.updateSettings(req, res));

// Image Gallery
router.get('/admin/image-gallery', (req, res) => adminController.imageGallery(req, res));
router.post('/admin/images', upload.single('image'), (req, res) => adminController.addImage(req, res));
router.delete('/admin/images/:id', (req, res) => adminController.deleteImage(req, res));

// Customers
router.get('/admin/customers', (req, res) => adminController.customers(req, res));

// Billing
router.get('/admin/billing', (req, res) => adminController.billing(req, res));

module.exports = router;
