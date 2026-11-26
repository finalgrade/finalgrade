import { generate, parse, walk } from 'css-tree'

export const addOriginToCssUrls = async (
  cssText: string,
  origin: string
): Promise<string> => {
  const ast = parse(cssText, {
    parseRulePrelude: false,
    parseValue: true,
  })

  walk(ast, {
    enter(node) {
      if (node.type === 'Url') {
        const url = node.value.trim()

        if (
          !url.startsWith('data:') &&
          !url.startsWith('http://') &&
          !url.startsWith('https://') &&
          !url.startsWith('//')
        ) {
          node.value = `${origin}${url}`
        }
      }
    },
    visit: 'Url',
  })

  return generate(ast)
}
