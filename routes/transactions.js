const express = require('express');
const router = express.Router();
const {
  checkAvailability,
  issueBook,
  returnBook,
  payFine,
  getIssuesByMembership
} = require('../controllers/transactionsController');
const { protect } = require('../middleware/auth');

// All transaction routes are available to both admin and user
router.use(protect);

router.post('/check-availability', checkAvailability);
router.post('/issue', issueBook);
router.post('/return', returnBook);
router.post('/pay-fine', payFine);
router.get('/issues/:membershipNumber', getIssuesByMembership);

module.exports = router;

