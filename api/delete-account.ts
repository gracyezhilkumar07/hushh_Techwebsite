import { z } from 'zod';
import { createHandler } from './shared/api-helper.js';
import {
    createDeleteAccountAdminClientFromEnv,
    executeDeleteAccount,
} from './delete-account-service.js';

// delete-account currently doesn't require a body, but we keep the handler consistent
const DeleteAccountSchema = z.any();

export default createHandler(DeleteAccountSchema, async (req, res) => {
    if (req.method !== 'POST') {
        return res.status(405).json({
            success: false,
            error: 'Method not allowed',
        });
    }

    const { adminClient, auditSecret } = createDeleteAccountAdminClientFromEnv();
    const result = await executeDeleteAccount({
        adminClient,
        authHeader: req.headers?.authorization || req.headers?.Authorization || null,
        auditSecret,
    });

    return res.status(result.status).json(result.body);
});
