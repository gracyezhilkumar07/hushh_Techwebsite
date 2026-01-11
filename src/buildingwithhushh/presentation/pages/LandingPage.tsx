/**
 * BuildingWithHushh Landing Page
 * Main entry point with Google/Apple sign-in
 * Branded differently from main hushh.ai
 */

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Flex,
  VStack,
  Heading,
  Text,
  Button,
  Icon,
  Spinner,
  useToast,
} from '@chakra-ui/react';
import { FcGoogle } from 'react-icons/fc';
import { FaApple } from 'react-icons/fa';
import { useBWHAuth } from '../../hooks/useBWHAuth';
import { BWH_CONSTANTS } from '../../core/constants';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const {
    isAuthenticated,
    isLoading,
    error,
    handleGoogleSignIn,
    handleAppleSignIn,
  } = useBWHAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(BWH_CONSTANTS.ROUTES.DASHBOARD);
    }
  }, [isAuthenticated, navigate]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast({
        title: 'Sign-in Error',
        description: error,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  }, [error, toast]);

  return (
    <Box
      minH="100vh"
      bg={BWH_CONSTANTS.COLORS.BACKGROUND}
      position="relative"
      overflow="hidden"
    >
      {/* Background gradient effects */}
      <Box
        position="absolute"
        top="-20%"
        left="-10%"
        w="60%"
        h="60%"
        bgGradient="radial(circle, rgba(139, 92, 246, 0.3) 0%, transparent 70%)"
        filter="blur(100px)"
        pointerEvents="none"
      />
      <Box
        position="absolute"
        bottom="-20%"
        right="-10%"
        w="50%"
        h="50%"
        bgGradient="radial(circle, rgba(6, 182, 212, 0.2) 0%, transparent 70%)"
        filter="blur(100px)"
        pointerEvents="none"
      />

      <Flex
        minH="100vh"
        align="center"
        justify="center"
        px={4}
        position="relative"
        zIndex={1}
      >
        <VStack spacing={8} maxW="md" w="full" textAlign="center">
          {/* Logo/Brand */}
          <VStack spacing={2}>
            <Box
              w="80px"
              h="80px"
              borderRadius="2xl"
              bgGradient={BWH_CONSTANTS.GRADIENTS.HERO}
              display="flex"
              alignItems="center"
              justifyContent="center"
              boxShadow="0 0 40px rgba(139, 92, 246, 0.4)"
            >
              <Text fontSize="3xl" fontWeight="bold" color="white">
                BWH
              </Text>
            </Box>
            <Heading
              as="h1"
              fontSize={{ base: '2xl', md: '3xl' }}
              fontWeight="bold"
              color={BWH_CONSTANTS.COLORS.TEXT_PRIMARY}
              mt={4}
            >
              {BWH_CONSTANTS.PRODUCT_NAME}
            </Heading>
          </VStack>

          {/* Tagline */}
          <VStack spacing={3}>
            <Text
              fontSize={{ base: 'xl', md: '2xl' }}
              fontWeight="semibold"
              bgGradient={BWH_CONSTANTS.GRADIENTS.HERO}
              bgClip="text"
            >
              {BWH_CONSTANTS.PRODUCT_TAGLINE}
            </Text>
            <Text
              fontSize="md"
              color={BWH_CONSTANTS.COLORS.TEXT_SECONDARY}
              maxW="sm"
            >
              {BWH_CONSTANTS.PRODUCT_DESCRIPTION}
            </Text>
          </VStack>

          {/* Auth buttons */}
          <VStack spacing={4} w="full" pt={4}>
            {isLoading ? (
              <Flex align="center" justify="center" h="120px">
                <Spinner
                  size="xl"
                  color={BWH_CONSTANTS.COLORS.PRIMARY}
                  thickness="3px"
                />
              </Flex>
            ) : (
              <>
                {/* Sign in with Google */}
                <Button
                  w="full"
                  size="lg"
                  h="56px"
                  bg="white"
                  color="gray.800"
                  _hover={{ bg: 'gray.100', transform: 'translateY(-2px)' }}
                  _active={{ bg: 'gray.200' }}
                  borderRadius="xl"
                  boxShadow="lg"
                  transition="all 0.2s"
                  leftIcon={<Icon as={FcGoogle} boxSize={6} />}
                  onClick={handleGoogleSignIn}
                  aria-label="Sign in with Google"
                  tabIndex={0}
                >
                  Continue with Google
                </Button>

                {/* Sign in with Apple */}
                <Button
                  w="full"
                  size="lg"
                  h="56px"
                  bg="black"
                  color="white"
                  _hover={{ bg: 'gray.900', transform: 'translateY(-2px)' }}
                  _active={{ bg: 'gray.800' }}
                  borderRadius="xl"
                  boxShadow="lg"
                  transition="all 0.2s"
                  leftIcon={<Icon as={FaApple} boxSize={6} />}
                  onClick={handleAppleSignIn}
                  aria-label="Sign in with Apple"
                  tabIndex={0}
                >
                  Continue with Apple
                </Button>
              </>
            )}
          </VStack>

          {/* Terms */}
          <Text
            fontSize="xs"
            color={BWH_CONSTANTS.COLORS.TEXT_SECONDARY}
            maxW="xs"
            pt={4}
          >
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>

          {/* Powered by Hushh */}
          <Flex
            align="center"
            gap={2}
            pt={8}
            opacity={0.6}
          >
            <Text fontSize="sm" color={BWH_CONSTANTS.COLORS.TEXT_SECONDARY}>
              Powered by
            </Text>
            <Text
              fontSize="sm"
              fontWeight="semibold"
              color={BWH_CONSTANTS.COLORS.TEXT_PRIMARY}
            >
              Hushh.ai
            </Text>
          </Flex>
        </VStack>
      </Flex>
    </Box>
  );
};

export default LandingPage;
