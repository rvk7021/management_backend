const express = require('express');
const router = express.Router();
const {
  // Membership
  addMembership,
  updateMembership,
  getMemberships,
  getMembershipByNumber,
  // Books
  addBook,
  updateBook,
  getBooks,
  getBookBySerial,
  // Movies
  addMovie,
  updateMovie,
  getMovies,
  getMovieBySerial
} = require('../controllers/maintenanceController');
const { protect, authorize } = require('../middleware/auth');

// All maintenance routes are admin only
router.use(protect);
router.use(authorize('admin'));

// Membership routes
router.post('/membership', addMembership);
router.put('/membership/:membershipNumber', updateMembership);
router.get('/memberships', getMemberships);
router.get('/membership/:membershipNumber', getMembershipByNumber);

// Book routes
router.post('/book', addBook);
router.put('/book/:serialNumber', updateBook);
router.get('/books', getBooks);
router.get('/book/:serialNumber', getBookBySerial);

// Movie routes
router.post('/movie', addMovie);
router.put('/movie/:serialNumber', updateMovie);
router.get('/movies', getMovies);
router.get('/movie/:serialNumber', getMovieBySerial);

module.exports = router;

