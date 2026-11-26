import { useTheme } from 'fumadocs-ui/provider/base'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      className="mx-auto rounded-lg bg-amber-500 px-3 py-2 text-sm font-medium dark:bg-red-600"
    >
      Toggle Theme
    </button>
  )
}
