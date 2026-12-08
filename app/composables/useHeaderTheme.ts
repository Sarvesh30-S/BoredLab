export type HeaderTheme = 'light' | 'dark'

export function useHeaderTheme() {
  const theme = useState<HeaderTheme>('header:theme', () => 'light')

  const setTheme = (next: HeaderTheme) => {
    theme.value = next
  }

  return {
    theme: readonly(theme),
    setTheme,
  }
}
