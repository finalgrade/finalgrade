// https://gist.github.com/t3dotgg/a486c4ae66d32bf17c09c73609dacc5b?permalink_comment_id=5585186#gistcomment-5585186
// Types for the result object with discriminated union
type Success<T> = {
  value: T
  error: null
}

type Failure<E> = {
  value: null
  error: E
}

type Result<T, E = Error> = Success<T> | Failure<E>

type MaybePromise<T> = T | Promise<T>

// Main wrapper function
export async function tryCatch<T, E = Error>(
  promise: () => MaybePromise<T>
): Promise<Result<T, E>> {
  try {
    const value = await Promise.try(() => Promise.resolve(promise()))
    return { error: null, value }
  } catch (error) {
    return { error: error as E, value: null }
  }
}
