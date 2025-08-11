# Beauty Services Marketplace

A comprehensive web application that connects beauty service providers with customers in Lusaka and beyond. This platform allows customers to discover, book, and review beauty services while enabling service providers to showcase their offerings and manage their business.

## Features

### For Customers
- **Browse Services**: Explore a wide range of beauty services by category
- **Find Providers**: Search and filter service providers by location and service type
- **Book Appointments**: Easy online booking system with date and time selection
- **Read Reviews**: View customer ratings and reviews for service providers
- **Manage Bookings**: Track upcoming and past appointments
- **User Profiles**: Manage personal information and preferences

### For Service Providers
- **Business Profiles**: Create and customize business profiles with photos and descriptions
- **Service Management**: Add, edit, and remove services with pricing and duration
- **Booking Management**: View and manage customer appointments
- **Customer Reviews**: Receive and respond to customer feedback
- **Business Analytics**: Track ratings and customer satisfaction

## Technology Stack

### Frontend
- **React 18**: Modern React with hooks and functional components
- **React Router**: Client-side routing for seamless navigation
- **Axios**: HTTP client for API communication
- **React Icons**: Comprehensive icon library
- **CSS3**: Custom styling with responsive design
- **Context API**: State management for authentication and user data

### Backend
- **Node.js**: JavaScript runtime environment
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database with Mongoose ODM
- **JWT**: JSON Web Tokens for authentication
- **bcryptjs**: Password hashing and security
- **Multer**: File upload handling
- **Express Validator**: Input validation and sanitization

## Project Structure

```
beauty-services/
├── frontend/                 # React frontend application
│   ├── public/              # Static assets
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # React contexts (Auth)
│   │   ├── pages/           # Page components
│   │   ├── App.js           # Main application component
│   │   ├── index.js         # Application entry point
│   │   └── index.css        # Global styles
│   └── package.json         # Frontend dependencies
├── backend/                  # Node.js backend API
│   ├── models/              # MongoDB schemas
│   ├── routes/              # API route handlers
│   ├── middleware/          # Custom middleware
│   ├── server.js            # Express server setup
│   └── package.json         # Backend dependencies
└── README.md                # Project documentation
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd beauty-services
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**
   
   Create a `.env` file in the backend directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/beauty-services
   JWT_SECRET=your-secret-key-here
   PORT=5000
   ```

5. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```

6. **Start the frontend application**
   ```bash
   cd frontend
   npm start
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/profile` - Get user profile
- `PATCH /api/users/profile` - Update user profile
- `PATCH /api/users/password` - Change password

### Service Providers
- `GET /api/providers` - List all providers
- `GET /api/providers/:id` - Get provider details
- `GET /api/providers/profile/:id` - Get provider profile
- `PUT /api/providers/:id` - Update provider profile

### Services
- `GET /api/services` - List all services
- `GET /api/services/categories` - Get service categories
- `POST /api/services` - Create new service
- `DELETE /api/services/:id` - Delete service

### Bookings
- `GET /api/bookings` - Get user bookings
- `POST /api/bookings` - Create new booking
- `PUT /api/bookings/:id` - Update booking status

### Reviews
- `GET /api/reviews/provider/:id` - Get provider reviews
- `POST /api/reviews` - Create new review

## Features in Detail

### User Authentication
- Secure JWT-based authentication
- Password hashing with bcrypt
- Protected routes for authenticated users
- Role-based access control (customer/provider)

### Service Discovery
- Category-based service browsing
- Advanced search and filtering
- Provider ratings and reviews
- Service pricing and duration information

### Booking System
- Real-time availability checking
- Appointment scheduling
- Booking confirmation and management
- Email notifications (planned feature)

### Provider Management
- Business profile customization
- Service portfolio management
- Customer relationship management
- Performance analytics

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Future Enhancements

- **Payment Integration**: Secure payment processing for bookings
- **Real-time Chat**: Direct communication between customers and providers
- **Mobile App**: React Native mobile application
- **Analytics Dashboard**: Advanced business insights for providers
- **Multi-language Support**: Localization for different regions
- **Push Notifications**: Real-time updates and reminders
- **Advanced Search**: Location-based provider discovery
- **Social Features**: User recommendations and social sharing

## License

This project is licensed under the ISC License.

## Support

For support and questions, please contact the development team or create an issue in the repository.

---

**Built with ❤️ for the beauty services community in Lusaka** 
