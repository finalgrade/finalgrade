/**
 * Processes an array of items in batches, applying an asynchronous function to each batch sequentially.
 * @param items The array of items to be processed.
 * @param asyncFn The asynchronous function to apply to each batch of items. It receives the batch and the batch index as arguments.
 * @param batchSize The number of items to include in each batch. Default is 1000.
 * @returns A promise that resolves to an array of results from each batch.
 */

export const runBatchesInSequence = async <T, R>(
  items: T[],
  asyncFn: (item: T[], index: number) => Promise<R[] | void>,
  batchSize = 1000
): Promise<R[]> => {
  const results: R[] = []

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize)
    const batchResult = await asyncFn(batch, i / batchSize)
    if (batchResult) {
      results.push(...batchResult)
    }
  }

  return results
}
