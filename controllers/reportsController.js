const Issue = require('../models/Issue');
const Membership = require('../models/Membership');
const Book = require('../models/Book');
const Movie = require('../models/Movie');

// @desc    Get all active issues
// @route   GET /api/reports/active-issues
// @access  Private (Admin & User)
exports.getActiveIssues = async (req, res) => {
  try {
    const issues = await Issue.find({ 
      status: { $in: ['issued', 'overdue'] } 
    })
    .sort({ issueDate: -1 });

    // Enrich with item details and membership details
    const enrichedIssues = [];
    for (let issue of issues) {
      const itemDetails = issue.itemType === 'book' 
        ? await Book.findById(issue.itemId)
        : await Movie.findById(issue.itemId);
      
      // Fetch membership details
      const membership = await Membership.findOne({ membershipNumber: issue.membershipNumber });
      
      enrichedIssues.push({
        ...issue.toObject(),
        itemDetails,
        membershipDetails: membership
      });
    }

    res.status(200).json({
      success: true,
      count: enrichedIssues.length,
      data: enrichedIssues
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get master list of memberships
// @route   GET /api/reports/master-memberships
// @access  Private (Admin & User)
exports.getMasterMemberships = async (req, res) => {
  try {
    const memberships = await Membership.find().sort({ createdAt: -1 });

    // Add status based on end date
    const enrichedMemberships = memberships.map(membership => {
      const today = new Date();
      let calculatedStatus = membership.status;
      
      if (membership.status === 'active' && new Date(membership.endDate) < today) {
        calculatedStatus = 'expired';
      }

      return {
        ...membership.toObject(),
        calculatedStatus
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedMemberships.length,
      data: enrichedMemberships
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get master list of movies
// @route   GET /api/reports/master-movies
// @access  Private (Admin & User)
exports.getMasterMovies = async (req, res) => {
  try {
    const movies = await Movie.find({ isActive: true }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: movies.length,
      data: movies
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get master list of books
// @route   GET /api/reports/master-books
// @access  Private (Admin & User)
exports.getMasterBooks = async (req, res) => {
  try {
    const books = await Book.find({ isActive: true }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: books.length,
      data: books
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get overdue returns
// @route   GET /api/reports/overdue-returns
// @access  Private (Admin & User)
exports.getOverdueReturns = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find all issued or overdue items where return date has passed
    const overdueIssues = await Issue.find({
      status: { $in: ['issued', 'overdue'] },
      returnDate: { $lt: today }
    })
    .sort({ returnDate: 1 });

    // Calculate fine and enrich with item details
    const enrichedIssues = [];
    for (let issue of overdueIssues) {
      // Update status to overdue
      issue.status = 'overdue';
      
      // Calculate fine
      const daysLate = Math.ceil((today - new Date(issue.returnDate)) / (1000 * 60 * 60 * 24));
      issue.fine = daysLate * 10; // Rs. 10 per day
      await issue.save();

      const itemDetails = issue.itemType === 'book' 
        ? await Book.findById(issue.itemId)
        : await Movie.findById(issue.itemId);
      
      // Fetch membership details
      const membership = await Membership.findOne({ membershipNumber: issue.membershipNumber });
      
      enrichedIssues.push({
        ...issue.toObject(),
        itemDetails,
        membershipDetails: membership,
        daysOverdue: daysLate
      });
    }

    res.status(200).json({
      success: true,
      count: enrichedIssues.length,
      data: enrichedIssues
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get pending issue requests (placeholder - can be implemented based on requirements)
// @route   GET /api/reports/pending-issues
// @access  Private (Admin & User)
exports.getPendingIssueRequests = async (req, res) => {
  try {
    // This is a placeholder - in a real system, you might have a separate collection
    // for issue requests that are pending approval
    
    // For now, we'll return an empty array or you can implement a request system
    res.status(200).json({
      success: true,
      count: 0,
      data: [],
      message: 'No pending issue requests. This feature can be extended for request management.'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

