export function editorInstance(...records: unknown[]): string {
  return (
    records
      .map((record) => {
        if (typeof record === 'object' && record !== null) {
          for (const key of ['id', 'slug', 'code', 'to', 'name', 'title'])
            if (key in record) {
              const value = Reflect.get(record, key)
              if (typeof value === 'string')
                return encodeURIComponent(value).replace(
                  /[!'()*~]/g,
                  (char) => '%' + char.charCodeAt(0).toString(16).toUpperCase(),
                )
            }
          return 'item'
        }
        return encodeURIComponent(String(record)).replace(
          /[!'()*~]/g,
          (char) => '%' + char.charCodeAt(0).toString(16).toUpperCase(),
        )
      })
      .join(':')
      .slice(0, 300) || 'root'
  )
}
