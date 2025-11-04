const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Membership = require('../models/Membership');
const Book = require('../models/Book');
const Movie = require('../models/Movie');
const Issue = require('../models/Issue');

// Load env vars
dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    // Clear existing data (except users)
    console.log('🗑️  Clearing existing data...');
    await Membership.deleteMany({});
    await Book.deleteMany({});
    await Movie.deleteMany({});
    await Issue.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Create Memberships with Indian names
    console.log('📝 Creating memberships...');
    
    // Helper function to calculate end date
    const calculateEndDate = (startDate, type) => {
      const end = new Date(startDate);
      if (type === '6months') {
        end.setMonth(end.getMonth() + 6);
      } else if (type === '1year') {
        end.setFullYear(end.getFullYear() + 1);
      } else if (type === '2years') {
        end.setFullYear(end.getFullYear() + 2);
      }
      return end;
    };
    
    const membershipData = [
      {
        firstName: 'Rajesh',
        lastName: 'Kumar',
        contactName: 'Sunita Kumar',
        contactAddress: 'Flat 301, Shanti Apartments, Sector 15, Noida, Delhi NCR - 201301',
        aadharCardNo: '1234-5678-9001',
        startDate: new Date('2024-01-15'),
        endDate: calculateEndDate(new Date('2024-01-15'), '1year'),
        membershipType: '1year',
        status: 'active'
      },
      {
        firstName: 'Priya',
        lastName: 'Sharma',
        contactName: 'Rakesh Sharma',
        contactAddress: 'B-204, Green Valley Society, Andheri West, Mumbai - 400053',
        aadharCardNo: '2345-6789-0012',
        startDate: new Date('2024-02-20'),
        endDate: calculateEndDate(new Date('2024-02-20'), '6months'),
        membershipType: '6months',
        status: 'active'
      },
      {
        firstName: 'Amit',
        lastName: 'Patel',
        contactName: 'Neha Patel',
        contactAddress: 'House No. 45, MG Road, Koramangala, Bangalore - 560034',
        aadharCardNo: '3456-7890-1234',
        startDate: new Date('2024-03-10'),
        endDate: calculateEndDate(new Date('2024-03-10'), '2years'),
        membershipType: '2years',
        status: 'active'
      },
      {
        firstName: 'Kavita',
        lastName: 'Singh',
        contactName: 'Vikram Singh',
        contactAddress: '12/A, Civil Lines, Model Town, Ludhiana, Punjab - 141002',
        aadharCardNo: '4567-8901-2345',
        startDate: new Date('2023-12-01'),
        endDate: calculateEndDate(new Date('2023-12-01'), '1year'),
        membershipType: '1year',
        status: 'active'
      },
      {
        firstName: 'Arjun',
        lastName: 'Reddy',
        contactName: 'Lakshmi Reddy',
        contactAddress: 'Plot 78, Jubilee Hills, Hyderabad, Telangana - 500033',
        aadharCardNo: '5678-9012-3456',
        startDate: new Date('2024-01-05'),
        endDate: calculateEndDate(new Date('2024-01-05'), '6months'),
        membershipType: '6months',
        status: 'active'
      },
      {
        firstName: 'Sneha',
        lastName: 'Desai',
        contactName: 'Kiran Desai',
        contactAddress: 'Flat 102, Palm View Residency, Viman Nagar, Pune - 411014',
        aadharCardNo: '6789-0123-4567',
        startDate: new Date('2024-02-14'),
        endDate: calculateEndDate(new Date('2024-02-14'), '1year'),
        membershipType: '1year',
        status: 'active'
      },
      {
        firstName: 'Rohan',
        lastName: 'Mehta',
        contactName: 'Anjali Mehta',
        contactAddress: '15, Park Street Extension, Kolkata, West Bengal - 700016',
        aadharCardNo: '7890-1234-5678',
        startDate: new Date('2023-11-20'),
        endDate: calculateEndDate(new Date('2023-11-20'), '2years'),
        membershipType: '2years',
        status: 'active'
      },
      {
        firstName: 'Deepika',
        lastName: 'Iyer',
        contactName: 'Suresh Iyer',
        contactAddress: 'Villa 23, ECR Road, Neelankarai, Chennai - 600041',
        aadharCardNo: '8901-2345-6789',
        startDate: new Date('2024-03-01'),
        endDate: calculateEndDate(new Date('2024-03-01'), '6months'),
        membershipType: '6months',
        status: 'active'
      }
    ];
    
    // Create memberships one by one to allow auto-increment
    const memberships = [];
    for (const data of membershipData) {
      const membership = await Membership.create(data);
      memberships.push(membership);
    }
    console.log(`✅ Created ${memberships.length} memberships\n`);

    // Create Books
    console.log('📚 Creating books...');
    const bookData = [
      // Indian Authors
      {
        name: 'The God of Small Things',
        author: 'Arundhati Roy',
        category: 'Fiction',
        procurementDate: new Date('2023-06-15'),
        status: 'available'
      },
      {
        name: 'A Suitable Boy',
        author: 'Vikram Seth',
        category: 'Fiction',
        procurementDate: new Date('2023-07-20'),
        status: 'available'
      },
      {
        name: 'The White Tiger',
        author: 'Aravind Adiga',
        category: 'Fiction',
        procurementDate: new Date('2023-08-10'),
        status: 'available'
      },
      {
        name: 'Train to Pakistan',
        author: 'Khushwant Singh',
        category: 'Historical Fiction',
        procurementDate: new Date('2023-05-25'),
        status: 'available'
      },
      {
        name: 'The Namesake',
        author: 'Jhumpa Lahiri',
        category: 'Fiction',
        procurementDate: new Date('2023-09-12'),
        status: 'available'
      },
      {
        name: 'Midnight\'s Children',
        author: 'Salman Rushdie',
        category: 'Fiction',
        procurementDate: new Date('2023-04-30'),
        status: 'available'
      },
      {
        name: 'The Palace of Illusions',
        author: 'Chitra Banerjee Divakaruni',
        category: 'Mythology',
        procurementDate: new Date('2023-10-05'),
        status: 'available'
      },
      {
        name: 'Sacred Games',
        author: 'Vikram Chandra',
        category: 'Thriller',
        procurementDate: new Date('2023-11-15'),
        status: 'available'
      },
      // International Authors
      {
        name: 'Harry Potter and the Philosopher\'s Stone',
        author: 'J.K. Rowling',
        category: 'Fantasy',
        procurementDate: new Date('2023-06-01'),
        status: 'available'
      },
      {
        name: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        category: 'Classic Fiction',
        procurementDate: new Date('2023-07-10'),
        status: 'available'
      },
      {
        name: '1984',
        author: 'George Orwell',
        category: 'Dystopian Fiction',
        procurementDate: new Date('2023-08-22'),
        status: 'available'
      },
      {
        name: 'The Alchemist',
        author: 'Paulo Coelho',
        category: 'Philosophy',
        procurementDate: new Date('2023-09-18'),
        status: 'available'
      },
      {
        name: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        category: 'Classic Fiction',
        procurementDate: new Date('2023-10-20'),
        status: 'available'
      },
      {
        name: 'Pride and Prejudice',
        author: 'Jane Austen',
        category: 'Romance',
        procurementDate: new Date('2023-11-25'),
        status: 'available'
      },
      {
        name: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        category: 'Fantasy',
        procurementDate: new Date('2023-12-05'),
        status: 'available'
      }
    ];
    
    // Create books one by one
    const books = [];
    for (const data of bookData) {
      const book = await Book.create(data);
      books.push(book);
    }
    console.log(`✅ Created ${books.length} books\n`);

    // Create Movies
    console.log('🎬 Creating movies...');
    const movieData = [
      // Indian Movies
      {
        name: '3 Idiots',
        author: 'Rajkumar Hirani',
        category: 'Drama/Comedy',
        procurementDate: new Date('2023-06-20'),
        status: 'available'
      },
      {
        name: 'Lagaan',
        author: 'Ashutosh Gowariker',
        category: 'Sports Drama',
        procurementDate: new Date('2023-07-15'),
        status: 'available'
      },
      {
        name: 'Dangal',
        author: 'Nitesh Tiwari',
        category: 'Biography',
        procurementDate: new Date('2023-08-05'),
        status: 'available'
      },
      {
        name: 'Taare Zameen Par',
        author: 'Aamir Khan',
        category: 'Drama',
        procurementDate: new Date('2023-09-10'),
        status: 'available'
      },
      {
        name: 'Dilwale Dulhania Le Jayenge',
        author: 'Aditya Chopra',
        category: 'Romance',
        procurementDate: new Date('2023-10-12'),
        status: 'available'
      },
      {
        name: 'Sholay',
        author: 'Ramesh Sippy',
        category: 'Action',
        procurementDate: new Date('2023-05-18'),
        status: 'available'
      },
      {
        name: 'Zindagi Na Milegi Dobara',
        author: 'Zoya Akhtar',
        category: 'Drama/Adventure',
        procurementDate: new Date('2023-11-08'),
        status: 'available'
      },
      // International Movies
      {
        name: 'The Shawshank Redemption',
        author: 'Frank Darabont',
        category: 'Drama',
        procurementDate: new Date('2023-06-25'),
        status: 'available'
      },
      {
        name: 'The Godfather',
        author: 'Francis Ford Coppola',
        category: 'Crime Drama',
        procurementDate: new Date('2023-07-30'),
        status: 'available'
      },
      {
        name: 'Inception',
        author: 'Christopher Nolan',
        category: 'Sci-Fi',
        procurementDate: new Date('2023-08-15'),
        status: 'available'
      },
      {
        name: 'Forrest Gump',
        author: 'Robert Zemeckis',
        category: 'Drama',
        procurementDate: new Date('2023-09-22'),
        status: 'available'
      },
      {
        name: 'The Dark Knight',
        author: 'Christopher Nolan',
        category: 'Action',
        procurementDate: new Date('2023-10-28'),
        status: 'available'
      }
    ];
    
    // Create movies one by one
    const movies = [];
    for (const data of movieData) {
      const movie = await Movie.create(data);
      movies.push(movie);
    }
    console.log(`✅ Created ${movies.length} movies\n`);

    // Create some active issues
    console.log('📋 Creating active issues...');
    
    // Issue 1: Rajesh borrowed "The God of Small Things"
    const book1 = books[0];
    book1.status = 'issued';
    await book1.save();
    
    const issue1 = await Issue.create({
      membershipNumber: memberships[0].membershipNumber,
      itemType: 'book',
      itemId: book1._id,
      serialNumber: book1.serialNumber,
      itemName: book1.name,
      authorName: book1.author,
      issueDate: new Date('2024-10-20'),
      returnDate: new Date('2024-11-04'),
      remarks: 'Regular issue',
      status: 'issued'
    });

    // Issue 2: Priya borrowed "3 Idiots" (overdue)
    const movie1 = movies[0];
    movie1.status = 'issued';
    await movie1.save();
    
    const issue2 = await Issue.create({
      membershipNumber: memberships[1].membershipNumber,
      itemType: 'movie',
      itemId: movie1._id,
      serialNumber: movie1.serialNumber,
      itemName: movie1.name,
      authorName: movie1.author,
      issueDate: new Date('2024-10-15'),
      returnDate: new Date('2024-10-30'),
      remarks: 'Extended viewing',
      status: 'overdue'
    });
    issue2.calculateFine();
    await issue2.save();

    // Issue 3: Amit borrowed "Harry Potter"
    const book9 = books[8];
    book9.status = 'issued';
    await book9.save();
    
    const issue3 = await Issue.create({
      membershipNumber: memberships[2].membershipNumber,
      itemType: 'book',
      itemId: book9._id,
      serialNumber: book9.serialNumber,
      itemName: book9.name,
      authorName: book9.author,
      issueDate: new Date('2024-10-25'),
      returnDate: new Date('2024-11-09'),
      remarks: 'Gift for son',
      status: 'issued'
    });

    // Issue 4: Kavita borrowed "Dangal"
    const movie2 = movies[2];
    movie2.status = 'issued';
    await movie2.save();
    
    const issue4 = await Issue.create({
      membershipNumber: memberships[3].membershipNumber,
      itemType: 'movie',
      itemId: movie2._id,
      serialNumber: movie2.serialNumber,
      itemName: movie2.name,
      authorName: movie2.author,
      issueDate: new Date('2024-10-28'),
      returnDate: new Date('2024-11-12'),
      remarks: 'Family movie night',
      status: 'issued'
    });

    // Issue 5: Arjun borrowed "The Alchemist" (overdue)
    const book11 = books[11];
    book11.status = 'issued';
    await book11.save();
    
    const issue5 = await Issue.create({
      membershipNumber: memberships[4].membershipNumber,
      itemType: 'book',
      itemId: book11._id,
      serialNumber: book11.serialNumber,
      itemName: book11.name,
      authorName: book11.author,
      issueDate: new Date('2024-10-10'),
      returnDate: new Date('2024-10-25'),
      remarks: 'Book club recommendation',
      status: 'overdue'
    });
    issue5.calculateFine();
    await issue5.save();

    console.log(`✅ Created 5 active issues (2 overdue)\n`);

    // Summary
    console.log('🎉 Database seeded successfully!\n');
    console.log('📊 Summary:');
    console.log(`   👥 Memberships: ${memberships.length}`);
    console.log(`   📚 Books: ${books.length} (${books.filter(b => b.status === 'available').length} available, ${books.filter(b => b.status === 'issued').length} issued)`);
    console.log(`   🎬 Movies: ${movies.length} (${movies.filter(m => m.status === 'available').length} available, ${movies.filter(m => m.status === 'issued').length} issued)`);
    console.log(`   📋 Active Issues: 5 (3 on-time, 2 overdue)`);
    console.log(`   💰 Total Fines: ₹${issue2.fine + issue5.fine}\n`);

    console.log('🌟 You can now login and explore the library with real data!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();

