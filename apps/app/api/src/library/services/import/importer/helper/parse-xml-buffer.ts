import iconv from 'iconv-lite'

export const parseXmlBufferAsUtf8 = async (buffer: Buffer): Promise<string> => {
  // read the first 200 bytes to find the encoding
  const head = buffer.subarray(0, 200).toString('ascii')
  const match = head.match(/<\?xml[^>]*encoding=["']([^"']+)["']/i)

  const encoding = match ? match[1].toLowerCase() : 'utf-8'

  const xmlString = iconv.decode(buffer, encoding)

  return xmlString
}
