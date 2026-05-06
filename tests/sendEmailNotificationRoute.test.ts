import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const sendMailMock = vi.fn()
const createTransportMock = vi.fn(() => ({
  sendMail: sendMailMock,
}))

vi.mock("nodemailer", () => ({
  default: {
    createTransport: (...args: unknown[]) => createTransportMock(...args),
  },
}))

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(),
}))

function createResponse() {
  let statusCode = 200
  let body: unknown

  return {
    get statusCode() {
      return statusCode
    },
    get body() {
      return body
    },
    status(code: number) {
      statusCode = code
      return this
    },
    json(payload: unknown) {
      body = payload
      return this
    },
  }
}

describe("send-email-notification route testEmail hardening", () => {
  const originalNodeEnv = process.env.NODE_ENV

  beforeEach(() => {
    vi.clearAllMocks()
    process.env.GMAIL_USER = "noreply@example.com"
    process.env.GMAIL_APP_PASSWORD = "app-password"
  })

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv
  })

  it("blocks testEmail mode in production", async () => {
    process.env.NODE_ENV = "production"
    const { default: handler } = await import("../api/send-email-notification.js")
    const res = createResponse()

    await handler(
      {
        method: "POST",
        body: { testEmail: "qa@example.com" },
      },
      res
    )

    expect(res.statusCode).toBe(403)
    expect(res.body).toEqual({ error: "Test email mode is disabled in production" })
    expect(sendMailMock).not.toHaveBeenCalled()
  })

  it("allows testEmail mode outside production", async () => {
    process.env.NODE_ENV = "development"
    sendMailMock.mockResolvedValueOnce({})
    const { default: handler } = await import("../api/send-email-notification.js")
    const res = createResponse()

    await handler(
      {
        method: "POST",
        body: { testEmail: "qa@example.com" },
      },
      res
    )

    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({ success: true, message: "Test email sent!" })
    expect(sendMailMock).toHaveBeenCalledTimes(1)
  })
})
