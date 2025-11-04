const Issue = require('../models/Issue');
const Book = require('../models/Book');
const Movie = require('../models/Movie');
const Membership = require('../models/Membership');

// @desc    Check book/movie availability
// @route   POST /api/transactions/check-availability
// @access  Private (Admin & User)
exports.checkAvailability = async (req, res) => {
  try {
    const { itemType, searchBy, searchValue } = req.body;

    // Validate input - at least one search parameter required
    if (!searchBy || !searchValue) {
      return res.status(400).json({
        success: false,
        message: 'Please provide search criteria (name, author, or category)'
      });
    }

    if (!itemType || !['book', 'movie'].includes(itemType)) {
      return res.status(400).json({
        success: false,
        message: 'Please specify item type: book or movie'
      });
    }

    const Model = itemType === 'book' ? Book : Movie;
    
    // Build search query
    let query = { isActive: true, status: 'available' };

    if (searchBy === 'name') {
      query.name = { $regex: searchValue, $options: 'i' };
    } else if (searchBy === 'author') {
      query.author = { $regex: searchValue, $options: 'i' };
    } else if (searchBy === 'category') {
      query.category = { $regex: searchValue, $options: 'i' };
    }

    const items = await Model.find(query).sort({ name: 1 });

    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No available ${itemType}s found matching your search criteria`
      });
    }

    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Issue a book/movie
// @route   POST /api/transactions/issue
// @access  Private (Admin & User)
exports.issueBook = async (req, res) => {
  try {
    const { membershipNumber, itemType, serialNumber, issueDate, returnDate, remarks } = req.body;

    // Validate required fields
    if (!membershipNumber || !itemType || !serialNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide membership number, item type, and serial number'
      });
    }

    // Verify membership exists and is active
    const membership = await Membership.findOne({ membershipNumber });
    if (!membership) {
      return res.status(404).json({
        success: false,
        message: 'Membership not found'
      });
    }

    if (membership.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Membership is not active. Please renew membership.'
      });
    }

    // Check if membership has expired
    if (new Date(membership.endDate) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Membership has expired. Please renew membership.'
      });
    }

    // Find the item
    const Model = itemType === 'book' ? Book : Movie;
    const item = await Model.findOne({ serialNumber });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `${itemType} not found`
      });
    }

    if (item.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: `This ${itemType} is currently not available`
      });
    }

    // Validate issue date
    const issDate = new Date(issueDate || Date.now());
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    issDate.setHours(0, 0, 0, 0);

    if (issDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Issue date cannot be earlier than today'
      });
    }

    // Calculate return date (15 days from issue date if not provided)
    let retDate;
    if (returnDate) {
      retDate = new Date(returnDate);
      const maxReturnDate = new Date(issDate);
      maxReturnDate.setDate(maxReturnDate.getDate() + 15);

      if (retDate > maxReturnDate) {
        return res.status(400).json({
          success: false,
          message: 'Return date cannot be more than 15 days from issue date'
        });
      }
    } else {
      retDate = new Date(issDate);
      retDate.setDate(retDate.getDate() + 15);
    }

    // Create issue record
    const issue = await Issue.create({
      membershipNumber,
      itemType,
      itemId: item._id,
      serialNumber: item.serialNumber,
      itemName: item.name,
      authorName: item.author,
      issueDate: issDate,
      returnDate: retDate,
      remarks: remarks || '',
      status: 'issued'
    });

    // Update item status
    item.status = 'issued';
    await item.save();

    res.status(201).json({
      success: true,
      message: `${itemType} issued successfully`,
      data: issue
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Return a book/movie
// @route   POST /api/transactions/return
// @access  Private (Admin & User)
exports.returnBook = async (req, res) => {
  try {
    const { issueId, serialNumber, actualReturnDate } = req.body;

    // Validate required fields
    if (!serialNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide serial number of the item'
      });
    }

    // Find the issue record
    let issue;
    if (issueId) {
      issue = await Issue.findOne({ issueId, status: { $in: ['issued', 'overdue'] } });
    } else {
      // Find by serial number
      issue = await Issue.findOne({ 
        serialNumber, 
        status: { $in: ['issued', 'overdue'] } 
      }).sort({ issueDate: -1 });
    }

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'No active issue found for this item'
      });
    }

    // Set actual return date
    const returnDateValue = actualReturnDate ? new Date(actualReturnDate) : new Date();
    issue.actualReturnDate = returnDateValue;

    // Calculate fine if overdue
    issue.calculateFine();

    // Update item status back to available
    const Model = issue.itemType === 'book' ? Book : Movie;
    const item = await Model.findById(issue.itemId);
    if (item) {
      item.status = 'available';
      await item.save();
    }

    // Don't mark as returned yet if there's a fine to be paid
    if (issue.fine > 0) {
      await issue.save();
      
      return res.status(200).json({
        success: true,
        message: 'Fine calculated. Please proceed to pay fine before completing return.',
        requiresFinePay: true,
        data: {
          issue,
          fine: issue.fine,
          daysLate: Math.ceil((returnDateValue - new Date(issue.returnDate)) / (1000 * 60 * 60 * 24))
        }
      });
    }

    // If no fine, complete the return
    issue.status = 'returned';
    issue.finePaid = true;
    await issue.save();

    res.status(200).json({
      success: true,
      message: 'Item returned successfully',
      requiresFinePay: false,
      data: issue
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Pay fine for overdue return
// @route   POST /api/transactions/pay-fine
// @access  Private (Admin & User)
exports.payFine = async (req, res) => {
  try {
    const { issueId, finePaid, remarks } = req.body;

    if (!issueId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide issue ID'
      });
    }

    const issue = await Issue.findOne({ issueId });

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue record not found'
      });
    }

    // Check if fine needs to be paid
    if (issue.fine > 0 && !finePaid) {
      return res.status(400).json({
        success: false,
        message: 'Please confirm fine payment before completing the transaction'
      });
    }

    // Update issue record
    issue.finePaid = true;
    issue.status = 'returned';
    if (remarks) {
      issue.remarks = issue.remarks ? `${issue.remarks}; ${remarks}` : remarks;
    }
    await issue.save();

    res.status(200).json({
      success: true,
      message: 'Fine paid successfully. Return transaction completed.',
      data: issue
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all issues for a membership
// @route   GET /api/transactions/issues/:membershipNumber
// @access  Private (Admin & User)
exports.getIssuesByMembership = async (req, res) => {
  try {
    const { membershipNumber } = req.params;

    const issues = await Issue.find({ membershipNumber })
      .sort({ issueDate: -1 });

    res.status(200).json({
      success: true,
      count: issues.length,
      data: issues
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

