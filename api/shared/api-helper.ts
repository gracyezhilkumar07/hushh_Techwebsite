import { ZodSchema, ZodError } from 'zod';

/**
 * Standard API Response format
 */
export interface ApiResponse<T = any> {
    success: boolean;
    message?: string;
    data?: T;
    error?: string;
    details?: any;
}

/**
 * Helper to handle API requests with validation and error handling
 */
export const createHandler = <T = any>(
    schema: ZodSchema<T> | null | undefined,
    handler: (req: any, res: any, data: T) => Promise<void>
) => {
    return async (req: any, res: any) => {
        // Standard CORS headers
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

        // Handle OPTIONS request
        if (req.method === 'OPTIONS') {
            return res.status(200).end();
        }

        try {
            // Validate request body if schema is provided
            const validatedData = schema ? schema.parse(req.body) : req.body;

            // Execute handler
            await handler(req, res, validatedData);
        } catch (error) {
            if (error instanceof ZodError) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation Error',
                    details: error.issues.map((e: any) => ({
                        path: e.path.join('.'),
                        message: e.message,
                    })),
                });
            }

            console.error('API Error:', error);
            const message = error instanceof Error ? error.message : 'Internal Server Error';

            return res.status(500).json({
                success: false,
                error: 'Internal Server Error',
                message: process.env.NODE_ENV === 'development' ? message : undefined,
            });
        }
    };
};

/**
 * Generic success response
 */
export const sendSuccess = (res: any, data: any, message?: string, status = 200) => {
    return res.status(status).json({
        success: true,
        message,
        data,
    });
};

/**
 * Generic error response
 */
export const sendError = (res: any, error: string, message?: string, status = 500, details?: any) => {
    return res.status(status).json({
        success: false,
        error,
        message,
        details,
    });
};
