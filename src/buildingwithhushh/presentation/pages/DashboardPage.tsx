/**
 * BuildingWithHushh Dashboard Page
 * Main homepage for BWH - no authentication required (friction-free)
 * Auth will be re-enabled when full product is ready
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Flex,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Avatar,
  IconButton,
  Spinner,
  useColorModeValue,
  Textarea,
  Input,
} from '@chakra-ui/react';
import { FiLogOut, FiPlus, FiGrid, FiCode, FiZap, FiUser } from 'react-icons/fi';
import { useBWHAuth } from '../../hooks/useBWHAuth';
import { BWH_CONSTANTS } from '../../core/constants';
import { trackPageView } from '../../services/trackEvent';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    isAuthenticated,
    isLoading,
    handleSignOut,
  } = useBWHAuth();
  
  // Prompt input state
  const [prompt, setPrompt] = useState('');
  
  // Generate anonymous visitor ID for tracking
  const [visitorId] = useState(() => {
    const stored = localStorage.getItem('bwh_visitor_id');
    if (stored) return stored;
    const newId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('bwh_visitor_id', newId);
    return newId;
  });

  // Track page view (works for both authenticated and anonymous users)
  useEffect(() => {
    const trackId = user?.id || visitorId;
    trackPageView(trackId, 'dashboard');
  }, [user?.id, visitorId]);

  // NO auth redirect - allow anonymous access
  // Authentication is optional for now

  return (
    <Box
      minH="100vh"
      bg={BWH_CONSTANTS.COLORS.BACKGROUND}
    >
      {/* Top Navigation Bar */}
      <Flex
        as="nav"
        px={6}
        py={4}
        borderBottom="1px"
        borderColor="whiteAlpha.100"
        align="center"
        justify="space-between"
        position="sticky"
        top={0}
        bg={BWH_CONSTANTS.COLORS.BACKGROUND}
        zIndex={10}
      >
        {/* Logo */}
        <HStack spacing={3}>
          <Box
            w="40px"
            h="40px"
            borderRadius="lg"
            bgGradient={BWH_CONSTANTS.GRADIENTS.HERO}
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Text fontSize="sm" fontWeight="bold" color="white">
              BWH
            </Text>
          </Box>
          <Text
            fontSize="lg"
            fontWeight="semibold"
            color={BWH_CONSTANTS.COLORS.TEXT_PRIMARY}
          >
            {BWH_CONSTANTS.PRODUCT_NAME}
          </Text>
        </HStack>

        {/* User Menu */}
        <HStack spacing={4}>
          <HStack spacing={3}>
            <Avatar
              size="sm"
              name={user?.fullName || user?.email}
              src={user?.avatarUrl}
            />
            <Text
              fontSize="sm"
              color={BWH_CONSTANTS.COLORS.TEXT_PRIMARY}
              display={{ base: 'none', md: 'block' }}
            >
              {user?.fullName || user?.email}
            </Text>
          </HStack>
          <IconButton
            aria-label="Sign out"
            icon={<FiLogOut />}
            variant="ghost"
            color={BWH_CONSTANTS.COLORS.TEXT_SECONDARY}
            _hover={{ color: BWH_CONSTANTS.COLORS.TEXT_PRIMARY }}
            onClick={handleSignOut}
          />
        </HStack>
      </Flex>

      {/* Main Content */}
      <Box px={6} py={8} maxW="6xl" mx="auto">
        {/* Welcome Section */}
        <VStack spacing={2} align="start" mb={8}>
          <Heading
            as="h1"
            fontSize={{ base: '2xl', md: '3xl' }}
            fontWeight="bold"
            color={BWH_CONSTANTS.COLORS.TEXT_PRIMARY}
          >
            Welcome back, {user?.fullName?.split(' ')[0] || 'Builder'}! 👋
          </Heading>
          <Text
            fontSize="md"
            color={BWH_CONSTANTS.COLORS.TEXT_SECONDARY}
          >
            Ready to build something amazing?
          </Text>
        </VStack>

        {/* Quick Actions */}
        <VStack spacing={6} align="stretch">
          {/* Create New Project CTA */}
          <Box
            p={8}
            borderRadius="2xl"
            bgGradient={BWH_CONSTANTS.GRADIENTS.CARD}
            border="1px"
            borderColor="whiteAlpha.100"
            textAlign="center"
          >
            <VStack spacing={4}>
              <Box
                w="64px"
                h="64px"
                borderRadius="xl"
                bgGradient={BWH_CONSTANTS.GRADIENTS.BUTTON}
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <FiPlus size={28} color="white" />
              </Box>
              <Heading
                as="h2"
                fontSize="xl"
                fontWeight="semibold"
                color={BWH_CONSTANTS.COLORS.TEXT_PRIMARY}
              >
                Create Your First Website
              </Heading>
              <Text
                fontSize="sm"
                color={BWH_CONSTANTS.COLORS.TEXT_SECONDARY}
                maxW="md"
              >
                Describe what you want to build, and our AI will create it for you in seconds.
              </Text>
              <Button
                size="lg"
                bgGradient={BWH_CONSTANTS.GRADIENTS.BUTTON}
                color="white"
                _hover={{ opacity: 0.9, transform: 'translateY(-2px)' }}
                _active={{ opacity: 0.8 }}
                borderRadius="xl"
                px={8}
                leftIcon={<FiPlus />}
                onClick={() => navigate('/buildingwithhushh/editor')}
              >
                Start Building
              </Button>
            </VStack>
          </Box>

          {/* Info Card */}
          <Box
            p={6}
            borderRadius="xl"
            bg={BWH_CONSTANTS.COLORS.SURFACE}
            border="1px"
            borderColor="whiteAlpha.100"
          >
            <HStack spacing={4} align="start">
              <Box
                w="48px"
                h="48px"
                borderRadius="lg"
                bg={`${BWH_CONSTANTS.COLORS.SECONDARY}20`}
                display="flex"
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
              >
                <FiGrid size={24} color={BWH_CONSTANTS.COLORS.SECONDARY} />
              </Box>
              <VStack align="start" spacing={1}>
                <Text
                  fontWeight="semibold"
                  color={BWH_CONSTANTS.COLORS.TEXT_PRIMARY}
                >
                  You're all set!
                </Text>
                <Text
                  fontSize="sm"
                  color={BWH_CONSTANTS.COLORS.TEXT_SECONDARY}
                >
                  Your sign-in is working correctly. Events are being tracked in Supabase.
                  Once you provide the full requirements, we'll build out the website builder functionality.
                </Text>
              </VStack>
            </HStack>
          </Box>

          {/* Debug Info */}
          <Box
            p={4}
            borderRadius="lg"
            bg="blackAlpha.300"
            border="1px"
            borderColor="whiteAlpha.50"
          >
            <Text fontSize="xs" color={BWH_CONSTANTS.COLORS.TEXT_SECONDARY} fontFamily="mono">
              <strong>Debug Info:</strong><br />
              User ID: {user?.id}<br />
              Email: {user?.email}<br />
              Product: {BWH_CONSTANTS.PRODUCT_ID}
            </Text>
          </Box>
        </VStack>
      </Box>
    </Box>
  );
};

export default DashboardPage;
