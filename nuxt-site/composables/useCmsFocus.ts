import { previewFocus } from '~/shared/cms/preview-focus.mjs'

export function useCmsFocus(page: string) {
  const route = useRoute()
  return computed<string>(() => previewFocus(route.query, page))
}
