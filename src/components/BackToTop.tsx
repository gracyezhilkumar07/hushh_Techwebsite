import React, { useState, useEffect } from 'react';
import { IconButton, Box } from '@chakra-ui/react';
import { ArrowUpIcon } from '@chakra-ui/icons';
import { motion, AnimatePresence } from 'framer-motion';

const MotionBox = motion(Box);

const BackToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  const toggleVisibility = () => {
    if (window.pageYOffset > 300) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  // Set the top cordinate to 0
  // make scrolling smooth
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  useEffect(() => {
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <MotionBox
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          position="fixed"
          bottom="2rem"
          right="2rem"
          zIndex={1000}
        >
          <IconButton
            aria-label="Back to top"
            icon={<ArrowUpIcon />}
            size="lg"
            colorScheme="blue"
            rounded="full"
            onClick={scrollToTop}
            boxShadow="xl"
            _hover={{ transform: 'translateY(-2px)' }}
            transition="all 0.2s"
          />
        </MotionBox>
      )}
    </AnimatePresence>
  );
};

export default BackToTop;
