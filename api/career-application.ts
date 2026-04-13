import { z } from 'zod';
import { createHandler, sendSuccess } from './shared/api-helper.js';

const CareerApplicationSchema = z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Invalid email address'),
    collegeEmail: z.string().email('Invalid college email address'),
    officialEmail: z.string().email('Invalid official email address').optional().or(z.literal('')),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    resumeLink: z.string().url('Invalid resume link'),
    college: z.string().min(1, 'College is required'),
    collegeValue: z.string().optional(),
    jobTitle: z.string().optional(),
    jobLocation: z.string().optional(),
    submittedAt: z.string().optional(),
}).refine((data) => ['LPU', 'MIT'].includes(data.collegeValue || data.college), {
    message: 'Invalid college selection',
    path: ['college'],
});

type CareerApplicationPayload = z.infer<typeof CareerApplicationSchema>;

export default createHandler(CareerApplicationSchema, async (request, response, validatedData) => {
    const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;

    if (!appsScriptUrl) {
        throw new Error('Missing GOOGLE_APPS_SCRIPT_URL');
    }

    const submittedAt = validatedData.submittedAt || new Date().toISOString();

    const scriptResponse = await fetch(appsScriptUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            ...validatedData,
            submittedAt,
        }),
    });

    const responseText = await scriptResponse.text();
    let scriptResult;

    try {
        scriptResult = responseText ? JSON.parse(responseText) : null;
    } catch (parseError) {
        console.warn('Unable to parse Apps Script response as JSON:', parseError);
    }

    const scriptSucceeded = scriptResponse.ok && (scriptResult?.success ?? true);

    if (!scriptSucceeded) {
        const message =
            scriptResult?.error ||
            scriptResult?.message ||
            (!scriptResponse.ok ? responseText : '') ||
            'Apps Script request failed';
        throw new Error(message);
    }

    return sendSuccess(response, {
        ...validatedData,
        submittedAt,
        appsScript: scriptResult,
    }, 'Application received and saved');
});
