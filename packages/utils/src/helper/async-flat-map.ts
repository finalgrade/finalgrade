// Credits:
// https://gist.github.com/Yopadd/d1381e0fdc1aa6bedaeb36b7a8381892

export function asyncMap<T, O>(
  arr: T[],
  asyncFn: (t: T, i: number) => Promise<O>
): Promise<O[]> {
  return Promise.all(arr.map(asyncFn))
}

function flatten<T>(arr: (T | T[])[]): T[] {
  return ([] as T[]).concat(...arr)
}

export async function asyncFlatMap<T, O>(
  arr: T[],
  asyncFn: (t: T, i: number) => Promise<O[] | O>
): Promise<O[]> {
  const mapResult = await asyncMap(arr, asyncFn)
  const flattenMapResult = flatten(mapResult)

  return Promise.all(flattenMapResult)
}
