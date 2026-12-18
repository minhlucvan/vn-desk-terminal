# Security

VN Desk terminal is read-only by design: it has no order path, holds no broker keys, and the server runs only the
read commands declared in `server/sources/*.yml`.

If you find a way to make it write, place an order, run an undeclared command, or leak data, please **do not open a
public issue with the details**. Open an issue titled "Security: private report" with no details, and we will reply
with a private channel. Please allow a reasonable time for a fix before disclosure.
