import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../../components/Common/Button';

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="not-found__card"
      >
        <p className="not-found__code" aria-hidden="true">404</p>
        <h1 className="not-found__title">This page drifted off</h1>
        <p className="not-found__text">
          The page you're looking for doesn't exist or was moved. Let's get you back to the conversation.
        </p>
        <div className="not-found__actions">
          <Link to="/chat">
            <Button variant="primary">Back to chat</Button>
          </Link>
          <Link to="/">
            <Button variant="secondary">Go home</Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
