import React, { useState, useEffect } from 'react';
import { Box, Button, Text, Link, Stack, HStack, useColorModeValue } from '@chakra-ui/react';
import { ExternalLinkIcon } from '@chakra-ui/icons';

interface CookieConsentProps {
  onAccept?: () => void;
  onDecline?: () => void;
}

const COOKIE_CONSENT_KEY = "cookie-consent";
const COOKIE_CONSENT_VERSION_KEY = "cookie-consent-version";
const COOKIE_CONSENT_VERSION = "2";

const CookieConsent: React.FC<CookieConsentProps> = ({ onAccept, onDecline }) => {
  const [isVisible, setIsVisible] = useState(false);

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.700', 'gray.300');

  useEffect(() => {
    const syncVisibilityFromStorage = () => {
      const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
      const version = localStorage.getItem(COOKIE_CONSENT_VERSION_KEY);
      const isAcceptedAndCurrent =
        consent === "accepted" && version === COOKIE_CONSENT_VERSION;
      setIsVisible(!isAcceptedAndCurrent);
    };

    const handleOpenPreferences = () => {
      localStorage.removeItem(COOKIE_CONSENT_KEY);
      localStorage.removeItem(COOKIE_CONSENT_VERSION_KEY);
      setIsVisible(true);
    };

    syncVisibilityFromStorage();
    window.addEventListener('storage', syncVisibilityFromStorage);
    window.addEventListener('hushh:cookie-consent:open', handleOpenPreferences as EventListener);

    return () => {
      window.removeEventListener('storage', syncVisibilityFromStorage);
      window.removeEventListener('hushh:cookie-consent:open', handleOpenPreferences as EventListener);
    };
  }, []);

  const handleAccept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    localStorage.setItem(COOKIE_CONSENT_VERSION_KEY, COOKIE_CONSENT_VERSION);
    setIsVisible(false);
    onAccept?.();
  };

  const handleDecline = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'declined');
    localStorage.setItem(COOKIE_CONSENT_VERSION_KEY, COOKIE_CONSENT_VERSION);
    setIsVisible(false);
    onDecline?.();
  };

  if (!isVisible) return null;

  return (
    <Box
      position="fixed"
      bottom="0"
      left="0"
      right="0"
      zIndex={9999}
      bg={bgColor}
      borderTop="1px solid"
      borderTopColor={borderColor}
      boxShadow="0 -4px 6px -1px rgba(0, 0, 0, 0.1)"
      p={{ base: 4, md: 6 }}
      transform="translateY(0)"
      transition="opacity 0.2s ease-in-out"
      role="alertdialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-description"
    >
      <Box maxW="container.xl" mx="auto">
        <Stack
          direction={{ base: 'column', md: 'row' }}
          align={{ base: 'flex-start', md: 'center' }}
          justify="space-between"
          gap={4}
        >
          <Box flex="1">
            <Text
              id="cookie-consent-title"
              fontWeight="bold"
              fontSize="lg"
              mb={2}
              color={textColor}
            >
              We value your privacy
            </Text>
            <Text
              id="cookie-consent-description"
              fontSize={{ base: 'sm', md: 'md' }}
              color={textColor}
              lineHeight="tall"
            >
              We use cookies to enhance your browsing experience, analyze site traffic,
              and personalize content. By clicking "Accept All", you consent to our use
              of cookies. You can manage your preferences or learn more about our cookie
              practices in our{' '}
              <Link
                href="/privacy-policy"
                color="blue.500"
                textDecor="underline"
                _hover={{ color: 'blue.600' }}
                isExternal
              >
                Privacy Policy <ExternalLinkIcon mx="1px" />
              </Link>
              .
            </Text>
          </Box>
          <HStack gap={3} flexShrink={0}>
            <Button
              onClick={handleDecline}
              variant="outline"
              colorScheme="gray"
              size="md"
              aria-label="Decline all cookies"
            >
              Decline
            </Button>
            <Button
              onClick={handleAccept}
              variant="solid"
              colorScheme="blue"
              size="md"
              aria-label="Accept all cookies"
            >
              Accept
            </Button>
          </HStack>
        </Stack>
      </Box>
    </Box>
  );
};

export default CookieConsent;
