const express = require('express');
const router = express.Router();
const {
  getActiveIssues,
  getMasterMemberships,
  getMasterMovies,
  getMasterBooks,
  getOverdueReturns,
  getPendingIssueRequests
} = require('../controllers/reportsController');
const { protect } = require('../middleware/auth');

// All report routes are available to both admin and user
router.use(protect);

router.get('/active-issues', getActiveIssues);
router.get('/master-memberships', getMasterMemberships);
router.get('/master-movies', getMasterMovies);
router.get('/master-books', getMasterBooks);
router.get('/overdue-returns', getOverdueReturns);
router.get('/pending-issues', getPendingIssueRequests);

module.exports = router;

