import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-8">
      <h1 className="text-8xl font-bold text-pink-500 mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-4">
        Page Not Found
      </h2>
      <p className="text-gray-500 mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="bg-pink-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-pink-600 transition-colors"
      >
        Go back Home
      </Link>
    </div>
  );
};

export default NotFound;