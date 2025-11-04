const Membership = require('../models/Membership');
const Book = require('../models/Book');
const Movie = require('../models/Movie');

// ============= MEMBERSHIP CONTROLLERS =============

// @desc    Add new membership
// @route   POST /api/maintenance/membership
// @access  Private/Admin
exports.addMembership = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      contactName,
      contactAddress,
      aadharCardNo,
      startDate,
      membershipType
    } = req.body;

    // Validate all fields
    if (!firstName || !lastName || !contactName || !contactAddress || !aadharCardNo) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if aadhar already exists
    const existingMembership = await Membership.findOne({ aadharCardNo });
    if (existingMembership) {
      return res.status(400).json({
        success: false,
        message: 'Membership already exists with this Aadhar card number'
      });
    }

    // Calculate end date based on membership type
    const start = new Date(startDate || Date.now());
    let endDate = new Date(start);

    switch (membershipType) {
      case '6months':
        endDate.setMonth(endDate.getMonth() + 6);
        break;
      case '1year':
        endDate.setFullYear(endDate.getFullYear() + 1);
        break;
      case '2years':
        endDate.setFullYear(endDate.getFullYear() + 2);
        break;
      default:
        endDate.setMonth(endDate.getMonth() + 6);
    }

    const membership = await Membership.create({
      firstName,
      lastName,
      contactName,
      contactAddress,
      aadharCardNo,
      startDate: start,
      endDate,
      membershipType: membershipType || '6months'
    });

    res.status(201).json({
      success: true,
      message: 'Membership added successfully',
      data: membership
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update membership
// @route   PUT /api/maintenance/membership/:membershipNumber
// @access  Private/Admin
exports.updateMembership = async (req, res) => {
  try {
    const { membershipNumber } = req.params;
    const { action, extensionType, status } = req.body;

    const membership = await Membership.findOne({ membershipNumber });

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: 'Membership not found'
      });
    }

    // Handle extension
    if (action === 'extend') {
      const currentEndDate = new Date(membership.endDate);
      let newEndDate = new Date(currentEndDate);

      switch (extensionType || '6months') {
        case '6months':
          newEndDate.setMonth(newEndDate.getMonth() + 6);
          break;
        case '1year':
          newEndDate.setFullYear(newEndDate.getFullYear() + 1);
          break;
        case '2years':
          newEndDate.setFullYear(newEndDate.getFullYear() + 2);
          break;
      }

      membership.endDate = newEndDate;
      membership.status = 'active';
    }

    // Handle cancellation
    if (action === 'cancel' || status === 'cancelled') {
      membership.status = 'cancelled';
    }

    // Update other fields if provided
    Object.keys(req.body).forEach(key => {
      if (key !== 'action' && key !== 'extensionType' && membership[key] !== undefined) {
        membership[key] = req.body[key];
      }
    });

    await membership.save();

    res.status(200).json({
      success: true,
      message: 'Membership updated successfully',
      data: membership
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all memberships
// @route   GET /api/maintenance/memberships
// @access  Private/Admin
exports.getMemberships = async (req, res) => {
  try {
    const memberships = await Membership.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: memberships.length,
      data: memberships
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get membership by number
// @route   GET /api/maintenance/membership/:membershipNumber
// @access  Private/Admin
exports.getMembershipByNumber = async (req, res) => {
  try {
    const membership = await Membership.findOne({ membershipNumber: req.params.membershipNumber });

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: 'Membership not found'
      });
    }

    res.status(200).json({
      success: true,
      data: membership
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============= BOOK CONTROLLERS =============

// @desc    Add new book
// @route   POST /api/maintenance/book
// @access  Private/Admin
exports.addBook = async (req, res) => {
  try {
    const { name, author, category, procurementDate } = req.body;

    // Validate all fields
    if (!name || !author || !category || !procurementDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, author, category, procurementDate'
      });
    }

    const book = await Book.create({
      name,
      author,
      category,
      procurementDate
    });

    res.status(201).json({
      success: true,
      message: 'Book added successfully',
      data: book
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update book
// @route   PUT /api/maintenance/book/:serialNumber
// @access  Private/Admin
exports.updateBook = async (req, res) => {
  try {
    const { serialNumber } = req.params;
    const { name, author, category, status, procurementDate, isActive } = req.body;

    const book = await Book.findOne({ serialNumber });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Update fields
    if (name) book.name = name;
    if (author) book.author = author;
    if (category) book.category = category;
    if (status) book.status = status;
    if (procurementDate) book.procurementDate = procurementDate;
    if (typeof isActive !== 'undefined') book.isActive = isActive;

    await book.save();

    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: book
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all books
// @route   GET /api/maintenance/books
// @access  Private/Admin
exports.getBooks = async (req, res) => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });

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

// @desc    Get book by serial number
// @route   GET /api/maintenance/book/:serialNumber
// @access  Private/Admin
exports.getBookBySerial = async (req, res) => {
  try {
    const book = await Book.findOne({ serialNumber: req.params.serialNumber });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    res.status(200).json({
      success: true,
      data: book
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============= MOVIE CONTROLLERS =============

// @desc    Add new movie
// @route   POST /api/maintenance/movie
// @access  Private/Admin
exports.addMovie = async (req, res) => {
  try {
    const { name, author, category, procurementDate } = req.body;

    // Validate all fields
    if (!name || !author || !category || !procurementDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, author, category, procurementDate'
      });
    }

    const movie = await Movie.create({
      name,
      author,
      category,
      procurementDate
    });

    res.status(201).json({
      success: true,
      message: 'Movie added successfully',
      data: movie
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update movie
// @route   PUT /api/maintenance/movie/:serialNumber
// @access  Private/Admin
exports.updateMovie = async (req, res) => {
  try {
    const { serialNumber } = req.params;
    const { name, author, category, status, procurementDate, isActive } = req.body;

    const movie = await Movie.findOne({ serialNumber });

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    // Update fields
    if (name) movie.name = name;
    if (author) movie.author = author;
    if (category) movie.category = category;
    if (status) movie.status = status;
    if (procurementDate) movie.procurementDate = procurementDate;
    if (typeof isActive !== 'undefined') movie.isActive = isActive;

    await movie.save();

    res.status(200).json({
      success: true,
      message: 'Movie updated successfully',
      data: movie
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all movies
// @route   GET /api/maintenance/movies
// @access  Private/Admin
exports.getMovies = async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });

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

// @desc    Get movie by serial number
// @route   GET /api/maintenance/movie/:serialNumber
// @access  Private/Admin
exports.getMovieBySerial = async (req, res) => {
  try {
    const movie = await Movie.findOne({ serialNumber: req.params.serialNumber });

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found'
      });
    }

    res.status(200).json({
      success: true,
      data: movie
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

