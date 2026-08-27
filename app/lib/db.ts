/**
 * Runs a database query, logging and rethrowing failures with a
 * user-facing message.
 */
export async function withDbErrorHandling<T>(
  failureMessage: string,
  query: () => Promise<T>,
  logPrefix = 'Database Error:',
): Promise<T> {
  try {
    return await query();
  } catch (error) {
    console.error(logPrefix, error);
    throw new Error(failureMessage);
  }
}
